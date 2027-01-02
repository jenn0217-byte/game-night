const TK = { G: 68.2, DT: 1 / 60, HP: 3, LO: 30, B: 2.5, CLOCK: 20 };
/* how much bigger the tanks are drawn than their numbers: as wide as the spot where a shell hits them */
const TANK_SIZE = 1.7;
const TANK_MAPS = ['tower', 'wall', 'twin', 'mill', 'valley'];
const TANK_MAP_NAMES = {
  tower: 'The Tower',
  wall: 'Castle Wall',
  twin: 'Two Castles',
  mill: 'Windmill Hill',
  valley: 'The Valley',
};
const tankCache = {};
const tankMapName = game => (TANK_MAPS.includes(game.map) ? game.map : 'tower');
function tankMap(game) {
  const name = tankMapName(game),
    key = (game.seed >>> 0) + name;
  if (tankCache[key]) return tankCache[key];
  const random = seededRandom((game.seed >>> 0) * 3 + 11),
    hiLeft = random() < 0.5,
    blockSize = TK.B,
    floor = TK.LO,
    map = { name, hiLeft, obs: [], cells: [] };
  if (name === 'tower') {
    const hi = floor + 15.5,
      xs = hiLeft ? 58.75 : 41.25;
    map.X = hiLeft ? { p1: 18, p2: 86 } : { p1: 14, p2: 82 };
    map.ground = x => {
      const d = hiLeft ? x - xs : xs - x;
      if (d <= 0) return hi;
      if (d < 1.5) return hi - 1.5 + Math.sqrt(2.25 - d * d);
      if (d >= 5) return floor;
      const e = 5 - d;
      return floor + 3.5 - Math.sqrt(Math.max(0, 12.25 - e * e));
    };
  } else if (name === 'wall' || name === 'twin') {
    map.X = { p1: 15, p2: 85 };
    map.ground = () => floor + 5;
  } else if (name === 'mill') {
    map.X = { p1: 14, p2: 86 };
    map.ground = x => {
      const d = Math.abs(x - 50);
      return floor + 3 + (d < 24 ? 14 * Math.pow(Math.cos(((d / 24) * Math.PI) / 2), 2) : 0);
    };
  } else {
    map.X = { p1: 14, p2: 86 };
    map.ground = x => {
      const d = Math.abs(x - 50);
      if (d <= 14) return floor;
      if (d >= 22) return floor + 18;
      return floor + (18 * (1 - Math.cos(((d - 14) / 8) * Math.PI))) / 2;
    };
  }
  const add = options => {
    options.ci = [];
    for (let cx = 0; cx < options.cols; cx++)
      for (let cy = 0; cy < options.rows + (options.teeth ? 1 : 0); cy++) {
        if (cy === options.rows && cx % 2) continue;
        options.ci.push(map.cells.length);
        map.cells.push({
          x0: options.x0 + cx * blockSize,
          x1: options.x0 + (cx + 1) * blockSize,
          y0: options.y0 + cy * blockSize,
          y1: options.y0 + (cy + 1) * blockSize,
          o: map.obs.length,
        });
      }
    options.x1 = options.x0 + options.cols * blockSize;
    options.y1 = options.y0 + (options.rows + (options.teeth ? 1 : 0)) * blockSize;
    map.obs.push(options);
  };
  if (name === 'tower')
    add({
      st: 'stone',
      x0: 41.25,
      y0: floor + 15.5,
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
  if (name === 'wall') add({ st: 'wall', x0: 40, y0: floor + 5, cols: 8, rows: 8, teeth: 1, win: [] });
  if (name === 'twin') {
    add({
      st: 'stone',
      x0: 31,
      y0: floor + 5,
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
      y0: floor + 5,
      cols: 4,
      rows: 10,
      teeth: 1,
      win: [
        [0.5, 0.3, 0.85],
        [0.5, 0.64, 0.85],
      ],
    });
  }
  if (name === 'mill') add({ st: 'mill', x0: 46.25, y0: floor + 16.5, cols: 3, rows: 8, teeth: 0, win: [] });
  if (name === 'valley') {
    add({ st: 'rock', x0: 43.75, y0: floor, cols: 5, rows: 2 });
    add({ st: 'rock', x0: 46.25, y0: floor + 2 * blockSize, cols: 3, rows: 7 });
    add({ st: 'rock', x0: 48.75, y0: floor + 9 * blockSize, cols: 1, rows: 3 });
  }
  map.bx0 = Math.min(...map.cells.map(cell => cell.x0));
  map.bx1 = Math.max(...map.cells.map(cell => cell.x1));
  map.by0 = Math.min(...map.cells.map(cell => cell.y0));
  map.by1 = Math.max(...map.cells.map(cell => cell.y1));
  map.top = map.by1 + (name === 'mill' ? 13 : 0);
  return (tankCache[key] = map);
}
/* stones that touch nothing that stands on the ground any more: the shot that took their wall brings them down too */
function looseStones(map, gone) {
  const at = new Map(map.cells.map((cell, k) => [`${cell.x0},${cell.y0}`, k])),
    held = new Set(),
    next = [];
  const hold = k => {
    if (k === undefined || gone.has(k) || held.has(k)) return;
    held.add(k);
    next.push(k);
  };
  map.cells.forEach((cell, k) => cell.y0 === map.by0 && hold(k));
  while (next.length) {
    const { x0, y0 } = map.cells[next.pop()];
    hold(at.get(`${x0 - TK.B},${y0}`));
    hold(at.get(`${x0 + TK.B},${y0}`));
    hold(at.get(`${x0},${y0 - TK.B}`));
    hold(at.get(`${x0},${y0 + TK.B}`));
  }
  return map.cells.map((_, k) => k).filter(k => !gone.has(k) && !held.has(k));
}
function tankBlades(game) {
  const map = tankMap(game);
  if (map.name !== 'mill') return null;
  // the roof and the sails stand on the top row of stones
  const top = map.by1 - TK.B,
    gone = game.br || [];
  if (map.cells.every((cell, k) => cell.y0 < top || gone.includes(k))) return null;
  const hx = 50,
    hy = map.obs[0].y0 + map.obs[0].rows * TK.B + 0.5,
    a0 = ((((game.n || 0) * 37) % 90) * Math.PI) / 180;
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
function tankWind(game) {
  const random = seededRandom((game.seed >>> 0) * 7 + (game.n || 0) * 131 + 3);
  return Math.round((random() * 2 - 1) * 10);
}
const tankHealth = (game, p) => {
  const h = (game.hp || {})[p];
  return h == null ? 3 : h > 3 ? Math.max(1, Math.ceil(h / 34)) : h;
};
const tankSpeed = pow => 1.142 * pow + 23.5;
function tankBarrel(game, p, ang) {
  const map = tankMap(game),
    x = map.X[p],
    y = map.ground(x) + 2.6,
    a = (ang * Math.PI) / 180;
  return [x + Math.cos(a) * 4.2, y + Math.sin(a) * 4.2];
}
function tankFire(game, by, ang, pow) {
  const wind = tankWind(game),
    map = tankMap(game),
    brk = new Set(game.br || []),
    BL = tankBlades(game),
    a = (ang * Math.PI) / 180,
    v = tankSpeed(pow),
    vw = 0.939 * wind,
    opponent = other(by);
  let [x, y] = tankBarrel(game, by, ang),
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
    for (const p of [opponent, by]) {
      if (p === by && i < 12) continue;
      const tx = map.X[p],
        ground = map.ground(tx);
      if (Math.abs(x - tx) < 3.6 && y > ground - 0.5 && y < ground + 3.6) {
        imp = [x, y];
        direct = p;
        break;
      }
    }
    if (imp) break;
    if (y <= map.ground(x)) {
      imp = [x, y];
      break;
    }
    if (
      x > map.bx0 &&
      x < map.bx1 &&
      y > map.by0 &&
      y < map.by1 &&
      map.cells.some((cell, k) => !brk.has(k) && x >= cell.x0 && x < cell.x1 && y >= cell.y0 && y < cell.y1)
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
          progress = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)));
        return Math.hypot(x - x0 - progress * dx, y - y0 - progress * dy) < 1;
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
    for (const seat of ['p1', 'p2']) {
      const tx = map.X[seat],
        ty = map.ground(tx) + 1.5;
      if (direct === seat || Math.hypot(imp[0] - tx, imp[1] - ty) < 6) dmg[seat] = 1;
    }
    map.cells.forEach((cell, k) => {
      if (!brk.has(k) && Math.hypot((cell.x0 + cell.x1) / 2 - imp[0], (cell.y0 + cell.y1) / 2 - imp[1]) < 3.6)
        br.push(k);
    });
    if (br.length) br.push(...looseStones(map, new Set([...brk, ...br])));
  }
  return { shots: [path], dmg, imps: [imp], wind, br, hitObs };
}
/* sounds: a cannon thump, a falling whistle while the shell flies, the explosion (all respect the app's mute) */
function playTankSound(k, dur) {
  try {
    if (SoundState.muted) return null;
    const audio = sharedAudio();
    const t = audio.currentTime;
    const noise = (len, f0, f1, gain) => {
      const n = Math.floor(audio.sampleRate * len),
        buffer = audio.createBuffer(1, n, audio.sampleRate),
        samples = buffer.getChannelData(0);
      for (let i = 0; i < n; i++) samples[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      const source = audio.createBufferSource();
      source.buffer = buffer;
      const filter = audio.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(f0, t);
      filter.frequency.exponentialRampToValueAtTime(f1, t + len);
      const gg = audio.createGain();
      gg.gain.value = gain;
      source.connect(filter);
      filter.connect(gg);
      gg.connect(audio.destination);
      source.start(t);
    };
    const tone = (type, f0, f1, len, gain) => {
      const oscillator = audio.createOscillator(),
        gg = audio.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(f0, t);
      oscillator.frequency.exponentialRampToValueAtTime(f1, t + len);
      gg.gain.setValueAtTime(gain, t);
      gg.gain.exponentialRampToValueAtTime(0.0001, t + len);
      oscillator.connect(gg);
      gg.connect(audio.destination);
      oscillator.start(t);
      oscillator.stop(t + len + 0.02);
      return oscillator;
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
      const oscillator = audio.createOscillator(),
        gain = audio.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(1500, t + 0.15);
      oscillator.frequency.exponentialRampToValueAtTime(520, t + L);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.045, t + 0.3);
      gain.gain.setValueAtTime(0.045, t + L - 0.05);
      gain.gain.linearRampToValueAtTime(0, t + L);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start(t);
      oscillator.stop(t + L + 0.05);
      return oscillator;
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
/* the last shell is still on its way or has just landed: then the buttons under the picture wait, and it keeps its size */
function lastShotFlies(game) {
  const state = turnCanvas.S;
  if (game.status !== 'done' || turnCanvas.id !== game.id || state?.key !== 'tanks') return false;
  return !!game.shot && game.shot.k !== state.shownK;
}
G.tanks = {
  title: 'Tanks',
  blurb: 'Aim, set the power, Fire! Mind the wind, and knock the stone down.',
  async start() {
    await create(base('tanks', tankNewGame(me)));
  },
  myMove: game => game.status === 'active' && game.turn === me,
  sub: game =>
    `${TANK_MAP_NAMES[tankMapName(game)]} · ${nameOf('p1')} ${tankHealth(game, 'p1')} · ${nameOf('p2')} ${tankHealth(game, 'p2')} hits left`,
  view(game) {
    const can = game.status === 'active' && game.turn === me,
      opp = other(me);
    const cap = turnCanvasCaption(game, can ? 'Your shot' : null),
      note =
        game.status === 'done'
          ? `${tankHealth(game, me)} to ${tankHealth(game, opp)} · ${TANK_MAP_NAMES[tankMapName(game)]}`
          : can
            ? Saved.get('gn-tanks-aimed') === '1'
              ? TANK_MAP_NAMES[tankMapName(game)]
              : 'Drag to aim, set the power, tap Fire!'
            : `${nameHtml(opp)} is aiming…`;
    return turnCanvasHtml(
      game,
      'Tanks',
      'tksc',
      cap,
      note,
      can,
      game.status === 'active' && game.turn === opp,
      lastShotFlies(game) ? '' : turnCanvasFoot(game, 'tanks'),
    );
  },
  after(game) {
    showRematchToast(game);
    mountTurnCanvas(game, turnCanvasGames.tanks);
  },
  async act(a, t, game) {
    if (a === 'tanks-start') return this.start();
    if (!game) return;
    if (a === 'tanks-again') {
      await startRematch(game, () => create(base('tanks', tankNewGame(other(game.by)))));
      return;
    }
    if (a === 'tanks-fire' && game.status === 'active' && game.turn === me) {
      Saved.set('gn-tanks-aimed', '1');
      const state = turnCanvas.S;
      if (!state || state.play || state.firing) return;
      state.firing = 1;
      const ang = Math.round(state.ang),
        pow = Math.round(state.pow);
      Saved.set('gn-tk-aim', JSON.stringify({ a: me === 'p2' ? 180 - ang : ang, p: pow }));
      const { r, patch } = tankApply(game, me, ang, pow),
        k = patch.shot.k;
      state.play = {
        k,
        by: me,
        shots: r.shots,
        dmg: r.dmg,
        imps: r.imps,
        hitObs: r.hitObs,
        t0: performance.now(),
        pre: { ...game },
      };
      state.seenK = k;
      try {
        await upd(game, patch);
      } finally {
        state.firing = 0;
      }
    }
  },
};
/* one shot: what changes in the game (the phone app and the TV both use this) */
function tankApply(game, by, ang, pow) {
  const r = tankFire(game, by, ang, pow),
    hp = { p1: Math.max(0, tankHealth(game, 'p1') - r.dmg.p1), p2: Math.max(0, tankHealth(game, 'p2') - r.dmg.p2) },
    time = Date.now(),
    br0 = (game.br || []).length;
  const gh = [];
  r.shots[0].forEach((q, i) => {
    if (i % 3 === 0) gh.push(Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10);
  });
  const patch = {
    hp,
    n: (game.n || 0) + 1,
    shot: { k: time, by, ang, pow, wind: r.wind, dmg: r.dmg, br0 },
    br: (game.br || []).concat(r.br),
    gh: { ...(game.gh || {}), [by]: gh },
    tT: time,
  };
  if (!hp.p1 || !hp.p2) {
    patch.status = 'done';
    patch.winner = !hp.p1 && !hp.p2 ? 'tie' : !hp.p1 ? 'p2' : 'p1';
  } else patch.turn = other(by);
  return { r, patch };
}
/* the game as it was just before its last shot (for replays) */
function tankPre(game) {
  const shot = game.shot;
  if (!shot) return game;
  return {
    ...game,
    n: (game.n || 1) - 1,
    br: (game.br || []).slice(0, shot.br0 != null ? shot.br0 : (game.br || []).length),
    hp: {
      p1: Math.min(3, tankHealth(game, 'p1') + (shot.dmg ? shot.dmg.p1 : 0)),
      p2: Math.min(3, tankHealth(game, 'p2') + (shot.dmg ? shot.dmg.p2 : 0)),
    },
  };
}
// the sun, or the moon at night
function sunOrMoon(ctx, { H, N, SS, PAL }) {
  if (N) {
    ctx.fillStyle = '#E9E6D2';
    ctx.beginPath();
    ctx.arc(18, 32, 6, 0, 7);
    ctx.fill();
    ctx.fillStyle = PAL.s0;
    ctx.beginPath();
    ctx.arc(20.8, 30.2, 5.4, 0, 7);
    ctx.fill();
  } else {
    const sy = SS ? H * 0.36 : 30,
      sx = SS ? 72 : 80,
      gradient = ctx.createRadialGradient(sx, sy, 0, sx, sy, 26);
    gradient.addColorStop(0, SS ? 'rgba(255,214,150,.95)' : 'rgba(255,250,215,.95)');
    gradient.addColorStop(0.35, SS ? 'rgba(255,170,90,.55)' : 'rgba(255,240,170,.45)');
    gradient.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(sx - 26, sy - 26, 52, 52);
    ctx.fillStyle = SS ? '#FFC27A' : '#FFF4C2';
    ctx.beginPath();
    ctx.arc(sx, sy, 7, 0, 7);
    ctx.fill();
  }
}
// the clouds
function clouds(ctx, state, night, sunset) {
  (state.clouds || []).forEach(cloud => {
    if (night) {
      [
        [0, 0, 14],
        [12, -3, 12],
        [22, 2, 10],
      ].forEach(([dx, dy, r]) => {
        const x = cloud.x + dx * cloud.s,
          y = cloud.y + dy * cloud.s,
          R0 = r * cloud.s,
          gradient = ctx.createRadialGradient(x, y, 0, x, y, R0);
        gradient.addColorStop(0, 'rgba(70,80,150,.22)');
        gradient.addColorStop(1, 'rgba(70,80,150,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(x - R0, y - R0, R0 * 2, R0 * 2);
      });
      return;
    }
    ctx.drawImage(
      TankPicture.cloudPicture(sunset),
      cloud.x - 9 * cloud.s,
      cloud.y - 11 * cloud.s,
      34 * cloud.s,
      18 * cloud.s,
    );
  });
}
// hit pips, you on the left
function hitPips(ctx, { XL, XR, COL, hpS, opp }) {
  [
    [me, XL + 4],
    [opp, XR - 19.6],
  ].forEach(([p, x0]) => {
    const n = hpS(p),
      color = COL[p][0];
    // a white plate, so they read on every sky
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.35;
    ctx.beginPath();
    ctx.roundRect(x0 - 0.5, 3, 15.6, 3.6, 1.8);
    ctx.fill();
    ctx.stroke();
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = k < n ? color : '#D3D7E3';
      ctx.beginPath();
      ctx.roundRect(x0 + 0.3 + k * 4.9, 3.7, 4.4, 2.2, 0.9);
      ctx.fill();
    }
  });
}
// the wind bar in the middle
function windBar(self, ctx, state, { g: game, P, PAL }) {
  {
    const w = P ? tankWind(P.pre) : tankWind(game),
      sw = me === 'p2' ? -w : w,
      bx = 35,
      bw = 30,
      by = 6.8;
    ctx.fillStyle = PAL.ink;
    ctx.globalAlpha = 0.9;
    ctx.font = golfFont(3.2, 800);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(w ? 'Wind ' + Math.abs(w) : 'No wind', 50, 2.7);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#1B2552';
    ctx.strokeStyle = '#8ABBDC';
    ctx.lineWidth = 0.35;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(bx, by - 1.8, bw, 3.6, 1.8) : ctx.rect(bx, by - 1.8, bw, 3.6);
    ctx.fill();
    ctx.stroke();
    const n = Math.ceil(Math.abs(sw) / 2),
      side = Math.sign(sw);
    if (n) {
      const L = (Math.abs(sw) / 10) * (bw / 2 - 0.6);
      ctx.fillStyle = '#8ABBDC';
      ctx.beginPath();
      ctx.roundRect
        ? ctx.roundRect(side > 0 ? 50 : 50 - L, by - 1.1, L, 2.2, 1.1)
        : ctx.rect(side > 0 ? 50 : 50 - L, by - 1.1, L, 2.2);
      ctx.fill();
      ctx.strokeStyle = '#2A3A67';
      ctx.lineWidth = 0.42;
      for (let k = 0; k < n * 2; k++) {
        const x = 50 + side * (k * 1.25 + 1);
        if (Math.abs(x - 50) > L - 0.3) break;
        ctx.beginPath();
        ctx.moveTo(x - side * 0.55, by - 0.75);
        ctx.lineTo(x + side * 0.35, by);
        ctx.lineTo(x - side * 0.55, by + 0.75);
        ctx.stroke();
      }
    }
  }
  const U = self.ui(state);
  return U;
}
// the Replay button
function replayButton(ctx, { g: game, P, TV, PAL, U }) {
  if (game.shot && !P && !TV) {
    const rep = U.rep;
    ctx.fillStyle = 'rgba(10,12,30,.65)';
    ctx.strokeStyle = 'rgba(138,187,220,.7)';
    ctx.lineWidth = 0.3;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(rep.x, rep.y, rep.w, rep.h, 2.3) : ctx.rect(rep.x, rep.y, rep.w, rep.h);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PAL.ink;
    ctx.font = golfFont(3, 800);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Replay', rep.x + rep.w / 2, rep.y + rep.h / 2 + 0.15);
  }
}
// your controls: the glowing aim line with its angle, the power slider and Fire!
/* the angle beside the end of the aim line, away from the tank, with a dark edge so it reads over the tower too */
function angleSign(ctx, angle, x, y, toTheLeft) {
  const degrees = Math.round(angle > 90 ? 180 - angle : angle) + '°',
    left = x + (toTheLeft ? -2 : 2);
  ctx.textAlign = toTheLeft ? 'right' : 'left';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 0.9;
  ctx.strokeStyle = 'rgba(28,27,58,.55)';
  ctx.strokeText(degrees, left, y);
  ctx.fillText(degrees, left, y);
}
function aimControls(self, ctx, state, t, { g: game, H, P, mx, Y, TV, M, FIRE, myTurn, opp, U: controls, left }) {
  /* your controls: glowing aim line with the angle, power slider with − and +, Fire! */
  if (myTurn) {
    self.near(ctx, state, () => {
      const wx = M.X[me],
        x = mx(wx),
        y = Y(M.ground(wx)) - 2.3,
        sa = (self.scrAng(state.ang) * Math.PI) / 180,
        L = 27,
        ux = Math.cos(sa),
        uy = -Math.sin(sa),
        nx = -uy,
        ny = ux,
        bx = x + ux * 4,
        by = y + uy * 4,
        ex = x + ux * L,
        ey = y + uy * L;
      const gradient = ctx.createLinearGradient(bx, by, ex, ey);
      gradient.addColorStop(0, 'rgba(255,255,255,0)');
      gradient.addColorStop(0.6, 'rgba(255,255,255,.55)');
      gradient.addColorStop(1, 'rgba(255,255,255,1)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(ex + nx * 0.75, ey + ny * 0.75);
      ctx.arc(ex, ey, 0.75, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true);
      ctx.lineTo(bx, by);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.25)';
      ctx.beginPath();
      ctx.arc(ex, ey, 1.6, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = golfFont(3.6, 800);
      angleSign(ctx, state.ang, ex, ey, ux < 0);
    });
    const kx = controls.sl.x0 + ((controls.sl.x1 - controls.sl.x0) * state.pow) / 100;
    ctx.fillStyle = '#fff';
    ctx.font = golfFont(3.6, 800);
    ctx.textAlign = 'center';
    ctx.fillText('Power ' + Math.round(state.pow), (controls.sl.x0 + controls.sl.x1) / 2, controls.sl.y - 6.4);
    ctx.lineCap = 'round';
    for (const [end, col] of [
      [controls.sl.x1, 'rgba(0,0,0,.4)'],
      [kx, FIRE[me][0]],
    ]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(controls.sl.x0, controls.sl.y);
      ctx.lineTo(end, controls.sl.y);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = 'rgba(0,0,0,.25)';
    ctx.lineWidth = 0.4;
    ctx.beginPath();
    ctx.arc(kx, controls.sl.y, 3.1, 0, 7);
    ctx.fill();
    ctx.stroke();
    for (const [k, s] of [
      ['minus', '−'],
      ['plus', '+'],
    ]) {
      const control = controls[k],
        on = state.drag && state.drag.k === 'rep' && state.drag.d < 0 === (k === 'minus');
      ctx.fillStyle = on ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.14)';
      ctx.strokeStyle = 'rgba(255,255,255,.6)';
      ctx.lineWidth = 0.35;
      ctx.beginPath();
      ctx.arc(control.x, control.y, 4.1, 0, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = golfFont(5, 900);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s, control.x, control.y + 0.2);
    }
    const fire = controls.fire,
      [fA, fD] = FIRE[me];
    ctx.fillStyle = state.drag && state.drag.k === 'fire' ? fD : fA;
    ctx.strokeStyle = fD;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(fire.x, fire.y, fire.w, fire.h, 4) : ctx.rect(fire.x, fire.y, fire.w, fire.h);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = golfFont(5.4, 900);
    ctx.fillText('Fire!', fire.x + fire.w / 2, fire.y + fire.h / 2 + 0.2);
    if (left != null) {
      const f = Math.max(0, left) / TK.CLOCK,
        cx = fire.x + fire.w - 4,
        cy = fire.y - 5;
      ctx.strokeStyle = 'rgba(255,255,255,.25)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(cx, cy, 2.8, 0, 7);
      ctx.stroke();
      ctx.strokeStyle = left < 5 ? '#FF5A4A' : '#fff';
      ctx.beginPath();
      ctx.arc(cx, cy, 2.8, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = left < 5 ? '#FF5A4A' : '#fff';
      ctx.font = golfFont(2.3, 900);
      ctx.fillText(String(Math.max(0, Math.ceil(left))), cx, cy + 0.15);
    }
  } else if (TV && game.status === 'active' && !P && state.tvAim) {
    const turn = game.turn,
      wx = M.X[turn],
      x = mx(wx),
      y = Y(M.ground(wx)) - 2.3,
      sa = (self.scrAng(state.tvAim.ang) * Math.PI) / 180,
      L = 27,
      ux = Math.cos(sa),
      uy = -Math.sin(sa),
      nx = -uy,
      ny = ux,
      bx = x + ux * 4,
      by = y + uy * 4,
      ex = x + ux * L,
      ey = y + uy * L;
    const gradient = ctx.createLinearGradient(bx, by, ex, ey);
    gradient.addColorStop(0, 'rgba(255,255,255,0)');
    gradient.addColorStop(0.6, 'rgba(255,255,255,.55)');
    gradient.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(ex + nx * 0.75, ey + ny * 0.75);
    ctx.arc(ex, ey, 0.75, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true);
    ctx.lineTo(bx, by);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = golfFont(2.4, 800);
    angleSign(ctx, state.tvAim.ang, ex, ey, ex < x);
    ctx.textAlign = 'center';
    ctx.font = golfFont(2.3, 800);
    ctx.fillText('Power ' + Math.round(state.tvAim.pow), x, y - 5.2);
  } else if (!TV && !game.bot && game.status === 'active' && game.turn !== me && (!P || P.by === me)) {
    const sent = P && P.by === me,
      half = sent ? 12 : 32;
    ctx.fillStyle = 'rgba(0,0,0,.6)';
    ctx.beginPath();
    ctx.roundRect(50 - half, H * 0.42 - 4.4, half * 2, 8.8, 4.4);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = golfFont(3.6, 900);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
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
/* while a shell flies the sign on top says whose shot it is; the next turn or the winner comes when it has landed */
function shotWords(by) {
  const note = document.getElementById('tcvnote'),
    sign = note && note.previousElementSibling;
  if (!sign) return;
  if (by && !sign.keep) {
    sign.keep = { cls: sign.className, words: sign.innerHTML, note: note.innerHTML };
    sign.className = 'tcap' + (by === me ? ' go' : '');
    sign.textContent = by === me ? 'Your shot' : nameOf(by) + '’s shot';
    note.innerHTML = '&nbsp;';
  } else if (!by && sign.keep) {
    sign.className = sign.keep.cls;
    sign.innerHTML = sign.keep.words;
    note.innerHTML = sign.keep.note;
    sign.keep = null;
  }
}
// the shell in the air and the explosion
function shellAndBoom(self, ctx, state, { g: game, P: play, mx, Y: toY, TV, N, PAL, M: map, COL }) {
  // shell and explosion
  if (play) {
    const el = (performance.now() - play.t0) / 1000,
      path = play.shots[0],
      dur = path.length * TK.DT * 2;
    if (!play.snd) {
      play.snd = 1;
      playTankSound('fire');
      play.wh = playTankSound('whistle', dur);
    }
    if (el < dur) {
      const fi = el / (TK.DT * 2),
        i = Math.min(path.length - 1, Math.floor(fi));
      ctx.lineCap = 'round';
      const bS = TANK_SIZE,
        bA = (self.scrAng(game.shot ? game.shot.ang : 45) * Math.PI) / 180,
        oX = mx(map.X[play.by]) + Math.cos(bA) * 4.2 * bS - mx(path[0][0]),
        oY = toY(map.ground(map.X[play.by])) - (2.6 + Math.sin(bA) * 4.2) * bS - toY(path[0][1]),
        pw = j => Math.max(0, 1 - j / 14),
        px = (v, j) => mx(v) + oX * pw(j),
        py = (v, j) => toY(v) + oY * pw(j);
      for (let k = Math.max(1, i - 16); k <= i; k++) {
        const f = (k - (i - 16)) / 16,
          [x0, y0] = path[k - 1],
          [x1, y1] = path[k];
        ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, f) * 0.95})`;
        ctx.lineWidth = 0.25 + f * 0.55;
        ctx.beginPath();
        ctx.moveTo(px(x0, k - 1), py(y0, k - 1));
        ctx.lineTo(px(x1, k), py(y1, k));
        ctx.stroke();
      }
      const q1 = path[Math.min(path.length - 1, i + 1)],
        fr = Math.max(0, Math.min(1, fi - i)),
        x = path[i][0] + (q1[0] - path[i][0]) * fr,
        y = path[i][1] + (q1[1] - path[i][1]) * fr;
      ctx.strokeStyle = 'rgba(255,255,255,.95)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      const hX = px(x, i + fr),
        hY = py(y, i + fr);
      ctx.moveTo(px(path[i][0], i), py(path[i][1], i));
      ctx.lineTo(hX, hY);
      ctx.stroke();
      {
        const r = 1.05;
        ctx.fillStyle = '#26262E';
        ctx.beginPath();
        ctx.arc(hX, hY, r, 0, 7);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 0.22;
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        ctx.beginPath();
        ctx.arc(hX - r * 0.3, hY - r * 0.35, r * 0.28, 0, 7);
        ctx.fill();
      }
      // above the picture: an arrow at its upper edge
      const edge = state.H - state.H / self.zoom(state);
      if (toY(y) < edge) {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.moveTo(mx(x), edge + 1.5);
        ctx.lineTo(mx(x) - 1.2, edge + 3.8);
        ctx.lineTo(mx(x) + 1.2, edge + 3.8);
        ctx.fill();
      }
    } else {
      const smoke = (el - dur) / 1,
        impact = play.imps[0];
      if (impact && smoke < 1) {
        const x = mx(impact[0]),
          y = toY(impact[1]);
        if (smoke < 0.2) {
          const gradient = ctx.createRadialGradient(x, y, 0, x, y, 6);
          gradient.addColorStop(0, `rgba(255,250,170,${1 - smoke * 4})`);
          gradient.addColorStop(0.35, `rgba(240,230,40,${0.85 - smoke * 3.5})`);
          gradient.addColorStop(1, 'rgba(240,230,40,0)');
          ctx.fillStyle = gradient;
          ctx.fillRect(x - 6, y - 6, 12, 12);
        }
        if (smoke > 0.08)
          [
            [-0.8, 0],
            [0.7, -0.4],
            [0, -1],
          ].forEach(([ox, oy], k) => {
            const r = 1.3 + smoke * 1.6 + k * 0.2;
            ctx.fillStyle = `rgba(${N ? '205,208,220' : '235,235,235'},${(1 - smoke) * 0.85})`;
            ctx.beginPath();
            ctx.arc(x + ox + smoke * 0.8, y + oy - smoke * 3.2, r, 0, 7);
            ctx.fill();
          });
        if (!play.boom) {
          play.boom = 1;
          play.boomT = state.boomT = performance.now();
          attempt(() => {
            if (play.wh) play.wh.stop();
          });
          playTankSound('boom');
          if (play.hitObs) playTankSound('stone');
          navigator.vibrate(24); // the picture itself shakes, not the page around it
          if (!TV && play.dmg && play.dmg[me] && play.by !== me) {
            navigator.vibrate([40, 30, 70]);
          }
          state.bits = [];
          const pb = new Set(play.pre.br || []);
          for (const k of game.br || [])
            if (!pb.has(k)) {
              const cell = map.cells[k];
              if (!cell) continue;
              const blown = Math.hypot((cell.x0 + cell.x1) / 2 - impact[0], (cell.y0 + cell.y1) / 2 - impact[1]) < 3.6;
              if (!blown)
                // lost its wall: it drops as a whole stone
                state.bits.push({
                  x: mx((cell.x0 + cell.x1) / 2),
                  y: toY((cell.y0 + cell.y1) / 2),
                  vx: (Math.random() - 0.5) * 3,
                  vy: 0,
                  c: map.name === 'mill' ? (N ? '#5D5866' : '#D5C8A8') : k % 2 ? PAL.st : PAL.sd,
                  r: TK.B - 0.16,
                  floor: toY(map.ground((cell.x0 + cell.x1) / 2)) - TK.B / 2,
                });
              for (let j = 0; blown && j < 2; j++) {
                const a = -Math.PI * Math.random(),
                  v = 6 + Math.random() * 10;
                state.bits.push({
                  x: mx((cell.x0 + cell.x1) / 2),
                  y: toY((cell.y0 + cell.y1) / 2),
                  vx: Math.cos(a) * v,
                  vy: Math.sin(a) * v - 4,
                  c: j ? PAL.st : PAL.sd,
                  r: 1.1,
                });
              }
            }
          if (tankBlades(play.pre) && !tankBlades(game)) {
            // the mill's roof and sails come down with it
            const { hx, hy } = tankBlades(play.pre);
            for (let k = 0; k < 14; k++)
              state.bits.push({
                x: mx(hx),
                y: toY(hy) - 1,
                vx: (k / 13 - 0.5) * 26,
                vy: -4 - Math.random() * 8,
                c: k % 2 ? (N ? '#3A2E36' : '#8C3B2E') : N ? '#C8CDE1' : '#FFF8E8',
                r: 2.2,
                floor: toY(map.ground(50)) - 1,
              });
          }
          if (game.status === 'done')
            for (const seat of ['p1', 'p2'])
              if (play.dmg[seat] && !tankHealth(game, seat)) {
                const tx = mx(map.X[seat]),
                  ty = toY(map.ground(map.X[seat])) - 1.2;
                for (let k = 0; k < 14; k++) {
                  const a = -Math.PI * (k / 13),
                    v = 8 + Math.random() * 12;
                  state.bits.push({
                    x: tx,
                    y: ty,
                    vx: Math.cos(a) * v,
                    vy: Math.sin(a) * v - 6,
                    c: k % 3 === 0 ? '#2A2A30' : k % 3 === 1 ? COL[seat][0] : N ? '#C9CCDA' : '#EFEFEF',
                    r: k % 3 === 2 ? 2.2 : 1.3,
                  });
                }
              }
          if (!state.bits.length) state.bits = null;
        }
      }
      if (smoke > 1.1 && !play.done) {
        play.done = 1;
        state.landT = performance.now();
        setTimeout(() => {
          if (state.play === play) {
            state.play = null;
          }
        }, 300);
      }
    }
  }
}
// bits of dirt and metal
function flyingBits(ctx, state) {
  if (state.bits) {
    const now = performance.now(),
      dt = Math.min(0.05, (now - (state.bitsT || now)) / 1000);
    state.bitsT = now;
    let alive = 0;
    for (const bit of state.bits) {
      bit.vy += 40 * dt;
      bit.x += bit.vx * dt;
      bit.y += bit.vy * dt;
      if (bit.floor && bit.y > bit.floor) {
        // whole stones come to rest on the ground
        bit.y = bit.floor;
        bit.vy *= -0.25;
        bit.vx *= 0.7;
      }
      const a = 1 - (now - state.boomT) / 1400;
      if (a > 0) {
        alive++;
        ctx.globalAlpha = a;
        ctx.fillStyle = bit.c;
        if (bit.r > 2 && !bit.floor) {
          ctx.globalAlpha = a * 0.7;
          ctx.beginPath();
          ctx.arc(bit.x, bit.y, bit.r * (1.6 - a * 0.6), 0, 7);
          ctx.fill();
        } else ctx.fillRect(bit.x - bit.r / 2, bit.y - bit.r / 2, bit.r, bit.r);
      }
    }
    ctx.globalAlpha = 1;
    if (!alive) state.bits = null;
  }
}
// the winner at the end
function gameOver(ctx, state, { g: game, H, P, Y, TV, XL, XR, M }) {
  // game over
  if (game.status === 'done' && !P && (!state.boomT || performance.now() - state.boomT > 1300)) {
    const won = TV || game.winner === me,
      gradient = ctx.createLinearGradient(0, H, 0, H * 0.35);
    gradient.addColorStop(0, won ? 'rgba(242,85,154,.75)' : 'rgba(0,0,0,.5)');
    gradient.addColorStop(1, won ? 'rgba(242,85,154,0)' : 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(XL, 0, XR - XL, H);
    const by = Math.max(16, Y(M.top) - 12.4);
    ctx.fillStyle = won ? '#C93A80' : '#2A2D3A';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(32, by, 36, 7.2, 0.8) : ctx.rect(32, by, 36, 7.2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = golfFont(3, 900);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      game.winner === 'tie' ? 'It’s a tie!' : !TV && won ? 'You won!' : nameOf(game.winner) + ' won!',
      50,
      by + 3.8,
    );
  }
  ctx.restore();
}
turnCanvasGames.tanks = {
  init(state, game) {
    state.seenK = state.shownK = game.shot ? game.shot.k : 0;
    let L = Saved.json('gn-tk-aim', null);
    const sa = L ? L.a : 55;
    state.ang = me === 'p2' ? 180 - sa : sa;
    state.pow = L ? L.p : 50;
    state.drag = null;
    state.bladeA = null;
    // a small loose flock that stays together
    state.birds = [
      { x: -10, y: 20, v: 6.5, ph: 0 },
      { x: -16, y: 17, v: 6.4, ph: 1 },
      { x: -19.5, y: 23, v: 6.5, ph: 2 },
    ];
    state.clouds = [0, 1].map(i => ({ x: i * 60 + 10, y: 22 + i * 16, s: 1 + i * 0.4 }));
  },
  sync(state, game) {
    if (game.shot && game.shot.k !== state.seenK) {
      state.seenK = game.shot.k;
      this.replay(state, game);
    }
  },
  replay(state, game) {
    const shot = game.shot;
    if (!shot) return;
    const pre = tankPre(game),
      r = tankFire(pre, shot.by, shot.ang, shot.pow);
    state.play = {
      k: shot.k,
      by: shot.by,
      shots: r.shots,
      dmg: shot.dmg || r.dmg,
      imps: r.imps,
      hitObs: r.hitObs,
      t0: performance.now(),
      pre,
      again: 1,
    };
  },
  /* a tablet held sideways sees more land to the left and right, instead of a small picture between dark bands */
  unitsWide: (width, height) => Math.max(100, Math.min(230, (118 * width) / height)),
  /* on a tall phone the field comes a little nearer */
  zoom(state) {
    return state.tv || state.ext ? 1 : 1 + Math.max(0, Math.min(0.12, (state.H - 136) * 0.01));
  },
  near(ctx, state, paint) {
    const zoom = this.zoom(state);
    ctx.save();
    ctx.translate(50, state.H);
    ctx.scale(zoom, zoom);
    ctx.translate(-50, -state.H);
    paint();
    ctx.restore();
  },
  /* on a tall phone the land stands higher, so the fight is not all at the bottom under an empty sky */
  landLift(state) {
    return state.tv ? 0 : Math.max(0, Math.min(24, (state.H - 128) * 0.42));
  },
  sx(x) {
    return me === 'p2' ? 100 - x : x;
  },
  scrAng(a) {
    return me === 'p2' ? 180 - a : a;
  },
  ui(state) {
    const height = state.H;
    return {
      sl: { x0: 14, x1: 50, y: height - 9 },
      minus: { x: 6.5, y: height - 9 },
      plus: { x: 57.5, y: height - 9 },
      fire: { x: 65, y: height - 15.5, w: 31, h: 13 },
      rep: { x: 77, y: 12, w: 19, h: 6 },
    };
  },
  hit(p, B, pad) {
    return p.x > B.x - pad && p.x < B.x + B.w + pad && p.y > B.y - pad && p.y < B.y + B.h + pad;
  },
  down(state, point) {
    const game = state.g;
    if (!game) return;
    const controls = this.ui(state);
    if (game.shot && !state.play && this.hit(point, controls.rep, 2)) {
      this.replay(state, game);
      playEffect('tok');
      return;
    }
    if (game.status !== 'active' || game.turn !== me || state.play) return;
    if (this.hit(point, controls.fire, 2.5)) {
      state.drag = { id: point.id, k: 'fire' };
      return;
    }
    for (const [k, d] of [
      ['minus', -1],
      ['plus', 1],
    ])
      if (Math.hypot(point.x - controls[k].x, point.y - controls[k].y) < 5.4) {
        state.pow = Math.max(0, Math.min(100, Math.round(state.pow) + d));
        state.drag = { id: point.id, k: 'rep', d, t: performance.now(), n: 0 };
        playEffect('tick', { pitch: 1.2 });
        return;
      }
    if (point.y > controls.sl.y - 7 && point.x > controls.sl.x0 - 3 && point.x < controls.sl.x1 + 3) {
      state.drag = { id: point.id, k: 'pow' };
      this.move(state, point);
      return;
    }
    if (point.y > Math.min(controls.sl.y - 7, controls.fire.y - 4)) return; // a tap beside a button is not an aim
    state.drag = { id: point.id, k: 'aim' };
    this.move(state, point);
  },
  move(state, p) {
    const drag = state.drag;
    if (!drag || drag.id !== p.id) return; // the newest finger plays, another one resting on the picture does not
    const controls = this.ui(state);
    if (drag.k === 'pow') {
      state.pow = Math.max(
        0,
        Math.min(100, Math.round(((p.x - controls.sl.x0) / (controls.sl.x1 - controls.sl.x0)) * 100)),
      );
      return;
    }
    if (drag.k === 'aim') {
      const g = state.g,
        M = tankMap(g),
        wx = M.X[me],
        gy = M.ground(wx) + 2.6,
        sx = this.sx(wx),
        sy = state.H - this.landLift(state) - gy;
      const zoom = this.zoom(state);
      let dx = 50 + (p.x - 50) / zoom - sx,
        dy = sy - (state.H - (state.H - p.y) / zoom);
      if (dy > 0) drag.above = true;
      else if (!drag.above) return; // a finger that starts under the tank aims once it is above it
      if (dy < 0) dy = 0;
      if (Math.hypot(dx, dy) < 2) return;
      const sa = Math.max(0, Math.min(180, (Math.atan2(dy, dx) * 180) / Math.PI));
      state.ang = this.scrAng(Math.round(sa));
    }
  },
  up(state, p) {
    const drag = state.drag;
    if (!drag || drag.id !== p.id) return;
    state.drag = null;
    const controls = this.ui(state);
    if (drag.k === 'fire' && this.hit(p, controls.fire, 2.5)) G.tanks.act('tanks-fire', null, state.g);
  },
  live(state, game) {
    let on = false;
    attempt(() => (on = game.status === 'active' && typeof hereIn === 'function' && hereIn(game.id)));
    if (on && !state.liveSince) state.liveSince = Date.now();
    if (!on) state.liveSince = 0;
    return on;
  },
  clockLeft(state, game) {
    if (state.tv) return game.status === 'active' ? TK.CLOCK - (Date.now() - (game.tT || 0)) / 1000 : null;
    if (!this.live(state, game)) return null;
    const st = Math.max(game.tT || 0, state.liveSince || 0);
    return TK.CLOCK - (Date.now() - st) / 1000;
  },
  step(state, dt) {
    (state.birds || []).forEach(bird => {
      bird.x += bird.v * dt;
      if (bird.x > 115) {
        bird.x = -15;
        bird.y = 12 + Math.random() * 22;
      }
    });
    (state.clouds || []).forEach(cloud => {
      cloud.x += dt * 1.6 * cloud.s;
      if (cloud.x > 135) cloud.x = -45;
    });
    const drag = state.drag;
    if (drag && drag.k === 'rep') {
      const e = performance.now() - drag.t;
      if (e > 420) {
        const n = Math.floor((e - 420) / 70);
        if (n > drag.n) {
          drag.n = n;
          state.pow = Math.max(0, Math.min(100, Math.round(state.pow) + drag.d));
        }
      }
    }
    const game = state.g;
    // a shot has been seen to its end: after the last one the buttons come
    if (
      game?.shot &&
      state.shownK !== game.shot.k &&
      state.seenK === game.shot.k &&
      !state.play &&
      !state.firing &&
      (game.status === 'active' || !state.boomT || performance.now() - state.boomT > 2950)
    ) {
      state.shownK = game.shot.k;
      if (game.status === 'done') setTimeout(render);
    }
    if (game && !state.tv && game.status === 'active' && game.turn === me && !state.play && !state.firing) {
      const L = this.clockLeft(state, game);
      if (L != null && L <= 0 && state.autoK !== game.n) {
        state.autoK = game.n;
        G.tanks.act('tanks-fire', null, game);
      }
    }
  },
  drawBlades(ctx, state, M, night, mx, toY, BL) {
    if (BL) {
      if (state.bladeA == null) state.bladeA = BL.a0;
      let bladeTurn = BL.a0 - state.bladeA;
      while (bladeTurn > Math.PI / 4) bladeTurn -= Math.PI / 2;
      while (bladeTurn < -Math.PI / 4) bladeTurn += Math.PI / 2;
      state.bladeA += bladeTurn * 0.08;
      const hx = mx(BL.hx),
        hy = toY(BL.hy),
        sgn = me === 'p2' ? -1 : 1,
        wood = night ? '#3E3530' : '#7A5A3A',
        sail = night ? 'rgba(200,205,225,.55)' : 'rgba(255,250,235,.9)';
      for (let k = 0; k < 4; k++) {
        const a = state.bladeA + (k * Math.PI) / 2,
          ux = Math.cos(a) * sgn,
          uy = -Math.sin(a),
          nx = -uy,
          ny = ux;
        ctx.strokeStyle = wood;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(hx + ux * 13, hy + uy * 13);
        ctx.stroke();
        ctx.fillStyle = sail;
        ctx.beginPath();
        ctx.moveTo(hx + ux * 3, hy + uy * 3);
        ctx.lineTo(hx + ux * 13, hy + uy * 13);
        ctx.lineTo(hx + ux * 13 + nx * 2.2, hy + uy * 13 + ny * 2.2);
        ctx.lineTo(hx + ux * 3 + nx * 2.2, hy + uy * 3 + ny * 2.2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = wood;
        ctx.lineWidth = 0.25;
        for (let s = 4; s < 13; s += 1.8) {
          ctx.beginPath();
          ctx.moveTo(hx + ux * s, hy + uy * s);
          ctx.lineTo(hx + ux * s + nx * 2.2, hy + uy * s + ny * 2.2);
          ctx.stroke();
        }
      }
      ctx.fillStyle = night ? '#2A2430' : '#4A3A2A';
      ctx.beginPath();
      ctx.arc(hx, hy, 1.2, 0, 7);
      ctx.fill();
      const obstacle = M.obs[0],
        X0 = Math.min(mx(obstacle.x0), mx(obstacle.x1)),
        W = Math.abs(mx(obstacle.x1) - mx(obstacle.x0)),
        rt = toY(obstacle.y1);
      ctx.fillStyle = night ? '#3A2E36' : '#8C3B2E';
      ctx.beginPath();
      ctx.moveTo(X0 - 1, rt + 0.3);
      ctx.lineTo(X0 + W / 2, rt - 3.4);
      ctx.lineTo(X0 + W + 1, rt + 0.3);
      ctx.closePath();
      ctx.fill();
    }
  },
  draw(ctx, state, t) {
    ctx.save();
    if (state.boomT && !LESS_MOTION) {
      const e = (performance.now() - state.boomT) / 1000;
      if (e < 0.35) {
        const a = (1 - e / 0.35) * 0.9;
        ctx.translate((Math.random() - 0.5) * 2 * a, (Math.random() - 0.5) * 2 * a);
      }
    }
    const game = state.g,
      height = state.H,
      play = state.play,
      mx = x => this.sx(x),
      landLift = this.landLift(state),
      toY = y => height - landLift - y,
      onTv = !!state.tv,
      leftNow = -(state.ext || 0),
      right = 100 + (state.ext || 0);
    const TOD = (() => {
        if (game.tod) return game.tod;
        const f = Saved.get('gn-tk-tod');
        if (f) return f;
        let h = 0;
        for (const ch of String(game.id || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
        return ['night', 'day', 'sunset'][h % 3];
      })(),
      night = TOD === 'night',
      sunset = TOD === 'sunset';
    const PAL = night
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
      : sunset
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
    const map = tankMap(game),
      TANK_SCALE = p => {
        try {
          return typeof wantsPink === 'function' ? wantsPink(p) : p === 'p2';
        } catch (_) {
          return p === 'p2';
        }
      },
      TANK_PINK = ['#FF4F9A', '#B8256A', '#FF9CC6'],
      TANK_BLUE = ['#2B74C4', '#18477F', '#5FA4EA'],
      COL = { p1: TANK_SCALE('p1') ? TANK_PINK : TANK_BLUE, p2: TANK_SCALE('p1') ? TANK_BLUE : TANK_PINK },
      FIRE = {
        p1: TANK_SCALE('p1') ? ['#FF2D87', '#B8105F'] : ['#1F7FE0', '#155CA6'],
        p2: TANK_SCALE('p1') ? ['#1F7FE0', '#155CA6'] : ['#FF2D87', '#B8105F'],
      };
    // what stands still is painted once and kept: the sky, the land, the stones
    const V = TankPicture.fromMySide(map),
      still = (name, what, paint) =>
        TankPicture.paintedOnce(
          ctx,
          state,
          name,
          [TOD, game.seed, game.map, me, what].join(),
          { XL: leftNow, XR: right, H: height },
          paint,
        );
    still('sky', '', ctx => {
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, PAL.s0);
      gradient.addColorStop(0.55, PAL.s1);
      gradient.addColorStop(1, PAL.s2);
      ctx.fillStyle = gradient;
      ctx.fillRect(leftNow, 0, right - leftNow, height);
      {
        const random = seededRandom((game.seed >>> 0) + 5);
        for (let i = 0; i < 14; i++) {
          const x = random() * 110 - 5,
            y = random() * height * 0.7,
            r = 10 + random() * 18,
            gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
          gradient.addColorStop(0, PAL.blot);
          gradient.addColorStop(1, PAL.blot.replace(/[^,]+\)$/, '0)'));
          ctx.fillStyle = gradient;
          ctx.fillRect(x - r, y - r, r * 2, r * 2);
        }
      }
      if (night) TankPicture.drawStars(ctx, 0, { g: game, H: height, XL: leftNow, XR: right, twinkling: false });
    });
    if (night) TankPicture.drawStars(ctx, t, { g: game, H: height, XL: leftNow, XR: right, twinkling: true });
    sunOrMoon(ctx, { H: height, N: night, SS: sunset, PAL });
    clouds(ctx, state, night, sunset);
    // little birds
    ctx.strokeStyle = night ? 'rgba(210,215,240,.55)' : sunset ? 'rgba(40,24,50,.75)' : 'rgba(30,40,60,.7)';
    ctx.lineWidth = 0.45;
    ctx.lineCap = 'round';
    (state.birds || []).forEach(bird => {
      const f = Math.sin(t / 120 + bird.ph * 2) * 0.9;
      ctx.beginPath();
      ctx.moveTo(bird.x - 1.6, bird.y - f);
      ctx.lineTo(bird.x, bird.y);
      ctx.lineTo(bird.x + 1.6, bird.y - f);
      ctx.stroke();
    });
    const nearer = ctx.getTransform(),
      zoom = this.zoom(state);
    // from here to the tanks everything is drawn a little nearer on a tall phone
    ctx.translate(50 - 50 * zoom, height - height * zoom);
    ctx.scale(zoom, zoom);
    still('land', '', c => {
      TankPicture.drawHills(c, { H: height, Y: toY, XL: leftNow, XR: right, N: night, SS: sunset, M: V });
      TankPicture.drawGround(c, { H: height, Y: toY, XL: leftNow, XR: right, PAL, M: V });
      TankPicture.drawSoil(c, { g: game, H: height, Y: toY, XL: leftNow, XR: right, N: night, SS: sunset, M: V, PAL });
    });
    // stone and windmill: before the shell lands, the stone as it was
    const brk = new Set((play && !play.boom ? play.pre.br : game.br) || []);
    still('stones', [...brk].join('.'), c => TankPicture.drawStoneworks(c, { M: V, brk, PAL, N: night, Y: toY }));
    this.drawBlades(ctx, state, map, night, mx, toY, tankBlades(play && !play.boom ? play.pre : game));
    // ghost of your last shot
    const myTurn = !onTv && game.status === 'active' && game.turn === me && !play;
    const ghp = onTv ? game.turn : me;
    if ((myTurn || (onTv && game.status === 'active' && !play)) && game.gh && game.gh[ghp] && game.gh[ghp].length > 3) {
      const q = game.gh[ghp];
      ctx.fillStyle = 'rgba(255,255,255,.6)';
      for (let i = 0; i < q.length; i += 2) {
        if (i % 4) continue;
        ctx.beginPath();
        ctx.arc(mx(q[i]), toY(q[i + 1]), 0.5, 0, 7);
        ctx.fill();
      }
      const count = q.length;
      ctx.strokeStyle = 'rgba(255,255,255,.5)';
      ctx.lineWidth = 0.3;
      ctx.beginPath();
      ctx.arc(mx(q[count - 2]), toY(q[count - 1]), 1.3, 0, 7);
      ctx.stroke();
    }
    // tanks
    const landed = !play || (performance.now() - play.t0) / 1000 > play.shots[0].length * TK.DT * 2;
    for (const seat of ['p1', 'p2']) {
      if (
        game.status === 'done' &&
        !tankHealth(game, seat) &&
        (!play || (play.boomT && performance.now() - play.boomT > 120))
      )
        continue;
      const wx = map.X[seat],
        x0t = mx(wx),
        y0t = toY(map.ground(wx));
      ctx.save();
      ctx.translate(x0t, y0t);
      // the shadow it stands on
      ctx.fillStyle = 'rgba(10,6,24,.3)';
      ctx.beginPath();
      ctx.ellipse(0.5, 0.3, 4.6 * TANK_SIZE, 0.55 * TANK_SIZE, 0, 0, 7);
      ctx.fill();
      ctx.scale(TANK_SIZE, TANK_SIZE);
      const x = 0,
        y = 0,
        tnow = performance.now(),
        sinceShot = play && play.by === seat ? (tnow - play.t0) / 1000 : 9,
        kick = sinceShot < 0.05 ? sinceShot / 0.05 : sinceShot < 0.55 ? Math.pow(1 - (sinceShot - 0.05) / 0.5, 2) : 0,
        sinceHit = play && play.boomT && play.dmg && play.dmg[seat] ? (tnow - play.boomT) / 1000 : 9,
        jolt = sinceHit < 0.9 ? Math.exp(-sinceHit * 5) * Math.cos(sinceHit * 22) : 0;
      let ang = seat === 'p1' ? 50 : 130;
      if (
        onTv
          ? seat === game.turn && game.status === 'active' && !play && state.tvAim
          : seat === me && game.status === 'active' && game.turn === me && !play
      )
        ang = onTv ? state.tvAim.ang : state.ang;
      else if (play && play.by === seat) ang = game.shot ? game.shot.ang : ang;
      else if (game.shot && game.shot.by === seat) ang = game.shot.ang;
      const aimAngle = (this.scrAng(ang) * Math.PI) / 180,
        bl = 4.2 - 1.5 * kick,
        bx = x + Math.cos(aimAngle) * bl,
        by = y - 2.6 - Math.sin(aimAngle) * bl;
      if (kick || jolt) {
        const sd = Math.cos(aimAngle) < 0 ? -1 : 1,
          impact = play.imps && play.imps[0],
          hd = impact && mx(impact[0]) > x0t ? -1 : 1;
        ctx.translate(
          -sd * 0.55 * kick + hd * 0.7 * (sinceHit < 0.9 ? Math.exp(-sinceHit * 5) * Math.min(1, sinceHit * 12) : 0),
          -Math.abs(jolt) * 0.5,
        );
        ctx.rotate(-sd * 0.07 * kick + hd * 0.13 * jolt);
      }
      TankPicture.drawBarrel(ctx, x, y - 2.6, bx, by, aimAngle, COL[seat]);
      if (sinceShot < 0.7) {
        const ux = Math.cos(aimAngle),
          uy = -Math.sin(aimAngle),
          mX = ux * 4.4,
          mY = -2.6 + uy * 4.4;
        for (let k = 0; k < 4; k++) {
          const f = Math.min(1, sinceShot / 0.7),
            d = (0.6 + k * 0.8) * Math.sqrt(f) * 1.6,
            r = 0.45 + f * (1.1 - k * 0.12);
          ctx.fillStyle = `rgba(235,235,240,${(1 - f) * 0.6})`;
          ctx.beginPath();
          ctx.arc(mX + ux * d, mY + uy * d - f * f * 1.4, r, 0, 7);
          ctx.fill();
        }
        if (sinceShot < 0.1) {
          const q = 1 - sinceShot / 0.1;
          ctx.fillStyle = `rgba(255,214,90,${q})`;
          ctx.beginPath();
          ctx.moveTo(mX - uy * 0.7, mY + ux * 0.7);
          ctx.lineTo(mX + ux * 3.4, mY + uy * 3.4);
          ctx.lineTo(mX + uy * 0.7, mY - ux * 0.7);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = `rgba(255,250,215,${q})`;
          ctx.beginPath();
          ctx.arc(mX + ux * 0.5, mY + uy * 0.5, 0.8, 0, 7);
          ctx.fill();
        }
      }
      if (game.status === 'active' && landed && tankHealth(game, seat) === 1)
        for (let k = 0; k < 3; k++) {
          const f = (tnow / 1700 + k / 3) % 1;
          ctx.fillStyle = `rgba(${night ? '150,152,165' : '70,70,78'},${Math.sin(f * Math.PI) * 0.42})`;
          ctx.beginPath();
          ctx.arc(x - 1.4 + Math.sin(f * 4 + k * 2) * 0.4 + f * 0.6, y - 2.6 - f * 4.2, 0.4 + f * 0.9, 0, 7);
          ctx.fill();
        }
      TankPicture.drawHull(ctx, COL[seat]);
      if (
        play &&
        landed &&
        play.dmg &&
        play.dmg[seat] &&
        (performance.now() - play.t0) / 1000 < play.shots[0].length * TK.DT * 2 + 0.5
      ) {
        ctx.fillStyle = 'rgba(255,255,255,.55)';
        ctx.beginPath();
        ctx.arc(x, y - 1.6, 4.5, 0, 7);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.setTransform(nearer);
    /* HUD: hit pips (you on the left), wind bar in the middle, replay */
    const hpS = p =>
        landed ? tankHealth(game, p) : Math.min(3, tankHealth(game, p) + (play && play.dmg ? play.dmg[p] : 0)),
      opp = other(me);
    if (!onTv) shotWords(play && !landed ? play.by : null);
    hitPips(ctx, { XL: leftNow, XR: right, COL, hpS, opp });
    const U = windBar(this, ctx, state, { g: game, P: play, PAL });
    replayButton(ctx, { g: game, P: play, TV: onTv, PAL, U });
    // live: both of you in the game, a shot clock
    const left = this.clockLeft(state, game);
    if (left != null && !play && !onTv) {
      ctx.fillStyle = '#E5352B';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(4, 10.2, 10.5, 4.2, 2.1) : ctx.rect(4, 10.2, 10.5, 4.2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = golfFont(2.2, 900);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('● LIVE', 9.25, 12.4);
    }
    aimControls(this, ctx, state, t, {
      g: game,
      H: height,
      P: play,
      mx,
      Y: toY,
      TV: onTv,
      M: map,
      FIRE,
      myTurn,
      opp,
      U,
      left,
    });
    this.near(ctx, state, () => {
      shellAndBoom(this, ctx, state, { g: game, P: play, mx, Y: toY, TV: onTv, N: night, PAL, M: map, COL });
      flyingBits(ctx, state);
    });
    gameOver(ctx, state, {
      g: game,
      H: height,
      P: play,
      Y: y => height - (height - toY(y)) * zoom,
      TV: onTv,
      XL: leftNow,
      XR: right,
      M: map,
    });
  },
};

/* end of the engine that the big screen shares */
/* let the shot land and the YOU WON! banner show before the app's result card */
holdResultCard('tanks', game => {
  const state = turnCanvas.S;
  return (
    state &&
    turnCanvas.id === game.id &&
    (!!state.play ||
      (state.landT && performance.now() - state.landT < 1800) ||
      (state.boomT && performance.now() - state.boomT < 3000))
  );
});
RULES['tanks'] = [
  'Three hits wins',
  'Drag around your tank to aim.',
  'Slide the power bar, or tap − and +, then tap Fire!',
  'Watch the wind. It pushes your shell.',
  'Stone in the way? Your shots knock pieces out of it.',
];
