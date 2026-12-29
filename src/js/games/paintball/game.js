/* PAINTBALL (both plan a move and a shot in secret, then it all happens at once; 3 hits and you're out) */
const PB = {
  C: 7,
  R: 9,
  DIRS: [
    [0, -1],
    [1, -1],
    [1, 0],
    [1, 1],
    [0, 1],
    [-1, 1],
    [-1, 0],
    [-1, -1],
  ],
};
function pbCrates(seed) {
  const R = tcvRng(seed),
    set = new Set();
  const want = 9 + Math.floor(R() * 3);
  let tries = 0;
  while (set.size < want && tries++ < 200) {
    const c = Math.floor(R() * PB.C),
      r = 1 + Math.floor(R() * (PB.R - 2));
    if (r === PB.R - 1 || r === 0) continue;
    const k = c + ',' + r;
    const mk = PB.C - 1 - c + ',' + (PB.R - 1 - r);
    set.add(k);
    set.add(mk);
  }
  return [...set].map(k => k.split(',').map(Number));
}
function pbIsCrate(g, c, r) {
  return (g.cr || []).some(q => q[0] === c && q[1] === r);
}
function pbReach(g, from, steps) {
  const seen = { [from + '']: 0 },
    q = [from],
    out = [from];
  while (q.length) {
    const cur = q.shift(),
      d = seen[cur + ''];
    if (d >= steps) continue;
    for (const [dx, dy] of [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ]) {
      const n = [cur[0] + dx, cur[1] + dy];
      if (n[0] < 0 || n[1] < 0 || n[0] >= PB.C || n[1] >= PB.R || pbIsCrate(g, n[0], n[1]) || seen[n + ''] != null)
        continue;
      seen[n + ''] = d + 1;
      q.push(n);
      out.push(n);
    }
  }
  return out;
}
function pbRay(g, from, dir) {
  const cells = [];
  let c = from[0],
    r = from[1];
  for (let i = 0; i < 12; i++) {
    c += dir[0];
    r += dir[1];
    if (c < 0 || r < 0 || c >= PB.C || r >= PB.R) return { cells, end: [c, r], crate: null };
    if (pbIsCrate(g, c, r)) return { cells, end: [c, r], crate: [c, r] };
    cells.push([c, r]);
  }
  return { cells, end: [c, r], crate: null };
}
function pbResolve(g) {
  if (!g.ap1 || !g.ap2 || g.status !== 'active') return null;
  let to = { p1: g.ap1.to, p2: g.ap2.to };
  if (to.p1[0] === to.p2[0] && to.p1[1] === to.p2[1]) to = { p1: g.pos.p1, p2: g.pos.p2 };
  const hit = { p1: 0, p2: 0 },
    rays = {},
    spl = (g.spl || []).slice();
  for (const p of ['p1', 'p2']) {
    const o = other(p),
      ray = pbRay(g, to[p], g['a' + p].dir),
      h = ray.cells.findIndex(q => q[0] === to[o][0] && q[1] === to[o][1]);
    rays[p] = { ...ray, hitAt: h };
    if (h >= 0) hit[o] = 1;
    else if (ray.crate) spl.push([...ray.crate, p === 'p1' ? 1 : 2]);
  }
  const ink = (g.ink || []).slice();
  for (const p of ['p1', 'p2']) {
    const R = rays[p],
      n = R.hitAt >= 0 ? R.hitAt + 1 : R.cells.length;
    R.cells.slice(0, n).forEach(q => ink.push([q[0], q[1], p === 'p1' ? 1 : 2]));
  }
  const hp = { p1: g.hp.p1 - hit.p1, p2: g.hp.p2 - hit.p2 },
    patch = {
      pos: to,
      hp,
      ap1: null,
      ap2: null,
      rd: (g.rd || 1) + 1,
      spl: spl.slice(-30),
      ink: ink.slice(-140),
      last: { k: Date.now(), from: g.pos, to, a1: g.ap1, a2: g.ap2, hit },
    };
  if (hp.p1 <= 0 || hp.p2 <= 0) {
    patch.status = 'done';
    patch.winner = hp.p1 <= 0 && hp.p2 <= 0 ? 'tie' : hp.p1 <= 0 ? 'p2' : 'p1';
  } else if (patch.rd > 20) {
    patch.status = 'done';
    patch.winner = hp.p1 > hp.p2 ? 'p1' : hp.p2 > hp.p1 ? 'p2' : 'tie';
  }
  return patch;
}
function pbNew() {
  const seed = Math.floor(Math.random() * 2147483646) + 1;
  return {
    seed,
    cr: pbCrates(seed),
    pos: { p1: [3, PB.R - 1], p2: [3, 0] },
    hp: { p1: 3, p2: 3 },
    rd: 1,
    ap1: null,
    ap2: null,
    spl: [],
    last: null,
  };
}
G.paint = {
  title: 'Paintball',
  blurb: 'Plan a move and a shot in secret. Then splat! 3 hits and you’re out.',
  async start() {
    await create(base('paint', pbNew()));
  },
  myMove: g => g.status === 'active' && !g['a' + me],
  sub: g => `${nameOf('p1')} ${g.hp.p1}♥ · ${nameOf('p2')} ${g.hp.p2}♥`,
  view(g) {
    const opp = other(me),
      mineIn = !!g['a' + me],
      theirsIn = !!g['a' + opp],
      can = g.status === 'active' && !mineIn,
      pl = ui.g.pb && ui.g.pb.id === g.id && ui.g.pb.rd === g.rd ? ui.g.pb : null;
    const step = !pl || !pl.to ? 1 : !pl.dir ? 2 : 3;
    const cap = tcvCap(
      g,
      can ? (step === 1 ? '1. Pick where to move' : step === 2 ? '2. Pick where to shoot' : 'Ready?') : null,
      mineIn ? (theirsIn ? 'SPLAT!' : 'Locked in · waiting...') : null,
    );
    const L = g.last,
      res =
        L && !can
          ? ''
          : L
            ? L.hit[opp] && L.hit[me]
              ? 'You both got hit!'
              : L.hit[opp]
                ? 'You hit them!'
                : L.hit[me]
                  ? 'You got hit!'
                  : 'Nobody got hit'
            : '';
    const note =
      g.status === 'done'
        ? ''
        : can
          ? step === 1
            ? `${res ? res + ' · ' : ''}Tap a white square (or stay put)`
            : step === 2
              ? 'Tap any square to aim that way'
              : 'Tap Fire to lock it in'
          : `Round ${g.rd}${theirsIn ? '' : ' · ' + esc(nameOf(opp)) + ' is planning'}`;
    const foot = can
      ? `<div class="tkbar"><button class="btn tkgo" data-act="paint-go" ${step < 3 ? 'disabled' : ''}>Fire!</button><button class="tkw" data-act="paint-clear">Start over</button></div>`
      : tcvFoot(g, 'paint');
    return tcvShell(g, 'Paintball', 'pbsc', cap, note, can, g.status === 'active' && !theirsIn, foot);
  },
  after(g) {
    wgRmToast(g);
    tcvMount(g, TCVD.paint);
    const p = pbResolve(g);
    if (p && !ui.g.pbBusy) {
      const ok = me === 'p1' || (ui.g.pbWait && Date.now() - ui.g.pbWait > 2500);
      if (!ui.g.pbWait) ui.g.pbWait = Date.now();
      if (ok) {
        ui.g.pbBusy = 1;
        store.update(g.id, p).finally(() => {
          ui.g.pbBusy = 0;
          ui.g.pbWait = 0;
        });
      } else setTimeout(() => render(), 2700);
    }
  },
  async act(a, t, g) {
    if (a === 'paint-start') return this.start();
    if (!g) return;
    if (a === 'paint-again') {
      await wgRematch(g, () => this.start());
      return;
    }
    if (g.status !== 'active' || g['a' + me]) return;
    if (a === 'paint-clear') {
      ui.g.pb = null;
      render();
      return;
    }
    if (a === 'paint-cell') {
      const c = +t.c,
        r = +t.r,
        pl = ui.g.pb && ui.g.pb.id === g.id && ui.g.pb.rd === g.rd ? ui.g.pb : (ui.g.pb = { id: g.id, rd: g.rd });
      if (!pl.to) {
        if (pbReach(g, g.pos[me], 2).some(q => q[0] === c && q[1] === r)) {
          pl.to = [c, r];
          playEffect('tick');
        } else {
          toast('Tap one of the white squares');
          return;
        }
      } else {
        const dx = c - pl.to[0],
          dy = r - pl.to[1];
        if (!dx && !dy) {
          pl.to = null;
          pl.dir = null;
          render();
          return;
        }
        const ang = Math.atan2(dy, dx),
          k = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8,
          map = [2, 3, 4, 5, 6, 7, 0, 1];
        pl.dir = PB.DIRS[map[k]];
        playEffect('tick', { pitch: 1.3 });
      }
      render();
      return;
    }
    if (a === 'paint-go') {
      const pl = ui.g.pb;
      if (!pl || !pl.to || !pl.dir) return;
      const plan = { to: pl.to, dir: pl.dir };
      ui.g.pb = null;
      playEffect('pop');
      const ng = { ...g, ['a' + me]: plan },
        p = pbResolve(ng);
      await upd(g, p ? { ...p, ['a' + me]: null } : { ['a' + me]: plan });
    }
  },
};
TCVD.paint = {
  init(S, g) {
    S.seenK = g.last ? g.last.k : 0;
  },
  sync(S, g) {
    if (g.last && g.last.k !== S.seenK) {
      S.seenK = g.last.k;
      S.play = { L: g.last, t0: performance.now(), pre: { ...g, cr: g.cr } };
    }
  },
  geo(S) {
    const cs = Math.min(100 / PB.C, (S.H - 4) / PB.R),
      ox = (100 - cs * PB.C) / 2,
      oy = (S.H - cs * PB.R) / 2;
    return { cs, ox, oy };
  },
  cell(S, c, r) {
    const G0 = this.geo(S),
      cc = me === 'p2' ? PB.C - 1 - c : c,
      rr = me === 'p2' ? PB.R - 1 - r : r;
    return [G0.ox + cc * G0.cs + G0.cs / 2, G0.oy + rr * G0.cs + G0.cs / 2];
  },
  down(S, p) {
    const g = S.g;
    if (!g || g.status !== 'active' || g['a' + me] || S.play) return;
    const G0 = this.geo(S);
    let c = Math.floor((p.x - G0.ox) / G0.cs),
      r = Math.floor((p.y - G0.oy) / G0.cs);
    if (c < 0 || r < 0 || c >= PB.C || r >= PB.R) return;
    if (me === 'p2') {
      c = PB.C - 1 - c;
      r = PB.R - 1 - r;
    }
    G.paint.act('paint-cell', { c, r }, g);
  },
};

/*
 * Paintball v2 look: Splatoon-style turf. Concrete arena, every shot paints the ground it crosses in
 * your colour (kept on the game as g.ink), bold ink splats with drips, chunky metal blocks with
 * hazard tops, your own characters with ink tanks, ink-blob shots with trails. Rules unchanged.
 */
(() => {
  const D = TCVD.paint;
  const PB2 = {};
  /* modelled bunkers + a turf picture drawn once; the old drawings stay as the fallback */
  const PBI = {},
    PBN = ['pb_can', 'pb_pyr', 'pb_brick'],
    PBW = [0.8, 1.14, 1.12];
  const pbImg = n => {
    const u = (window.GameArt || {})[n];
    if (!u) return null;
    let o = PBI[n];
    if (!o) {
      o = PBI[n] = new Image();
      o.onerror = () => {
        o.bad = 1;
      };
      o.src = u;
    }
    return o.bad ? null : o;
  };
  const pbTurf = () => {
    if (PB2.T) return PB2.T;
    const T = document.createElement('canvas'),
      R = rng(3, 5, 9);
    T.width = PB.C * 80;
    T.height = PB.R * 80;
    const q = T.getContext('2d');
    for (let r = 0; r < PB.R; r++) {
      const g = q.createLinearGradient(0, r * 80, 0, r * 80 + 80);
      g.addColorStop(0, r % 2 ? '#45B257' : '#5CCB69');
      g.addColorStop(1, r % 2 ? '#3CA54E' : '#50BF5F');
      q.fillStyle = g;
      q.fillRect(0, r * 80, T.width, 81);
    }
    q.lineCap = 'round';
    for (let i = 0; i < 2600; i++) {
      const x = R() * T.width,
        y = R() * T.height,
        l = 4 + R() * 7,
        a = (R() - 0.5) * 5;
      q.strokeStyle = R() < 0.5 ? 'rgba(20,95,45,.20)' : 'rgba(190,255,170,.20)';
      q.lineWidth = 1.6;
      q.beginPath();
      q.moveTo(x, y);
      q.lineTo(x + a, y - l);
      q.stroke();
    }
    /* soft patches, worn places at both ends and in the middle, sun from the upper left */
    for (let i = 0; i < 46; i++) {
      const x = R() * T.width,
        y = R() * T.height,
        rad = 50 + R() * 130,
        soft = q.createRadialGradient(x, y, 0, x, y, rad),
        tone = ['190,255,150', '10,96,48'][i % 2];
      soft.addColorStop(0, `rgba(${tone},${0.05 + R() * 0.06})`);
      soft.addColorStop(1, `rgba(${tone},0)`);
      q.fillStyle = soft;
      q.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    const sun = q.createLinearGradient(0, 0, T.width, T.height);
    sun.addColorStop(0, 'rgba(255,255,200,.16)');
    sun.addColorStop(0.5, 'rgba(255,246,180,0)');
    sun.addColorStop(1, 'rgba(0,60,50,.16)');
    q.fillStyle = sun;
    q.fillRect(0, 0, T.width, T.height);
    /* the padded sides throw a little shade on the grass */
    for (const [x, to] of [
      [0, 34],
      [T.width, T.width - 34],
    ]) {
      const edge = q.createLinearGradient(x, 0, to, 0);
      edge.addColorStop(0, 'rgba(8,50,28,.34)');
      edge.addColorStop(1, 'rgba(8,50,28,0)');
      q.fillStyle = edge;
      q.fillRect(Math.min(x, to), 0, 34, T.height);
    }
    return (PB2.T = T);
  };
  /* above the field stands a padded wall, so a character in the far row is in front of something */
  const WALL = 0.82,
    FOOT = 0.56;
  D.geo = function (S) {
    const cs = Math.min(96 / PB.C, (S.H - 1) / (PB.R + WALL + FOOT)),
      ox = (100 - cs * PB.C) / 2,
      oy = Math.max(0.5, (S.H - cs * (PB.R + WALL + FOOT)) / 2) + cs * WALL;
    return { cs, ox, oy };
  };
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function rng(a, b, i) {
    let s = ((a * 73856093) ^ (b * 19349663) ^ (i * 83492791)) >>> 0;
    return () => {
      s ^= s << 13;
      s >>>= 0;
      s ^= s >> 17;
      s ^= s << 5;
      s >>>= 0;
      return s / 4294967296;
    };
  }
  function splat(c, x, y, r, col, seed, big) {
    const R = rng(Math.round(x * 10), Math.round(y * 10), seed || 1);
    const T = window.tintedSprite && tintedSprite('paint3', col);
    if (T) {
      const w = r * 2.5;
      c.save();
      c.translate(x, y);
      c.rotate(R() * 6.283);
      c.drawImage(T, -w / 2, ((-w / 2) * T.height) / T.width, w, (w * T.height) / T.width);
      c.restore();
      return;
    }
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r * 0.62, 0, 7);
    c.fill();
    const n = big ? 9 : 6;
    for (let i = 0; i < n; i++) {
      const a = R() * 6.283,
        d = r * (0.45 + R() * 0.5),
        rr2 = r * (0.16 + R() * 0.22);
      c.beginPath();
      c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, rr2, 0, 7);
      c.fill();
      if (R() < 0.5) {
        const d2 = d + rr2 + r * (0.15 + R() * 0.3);
        c.beginPath();
        c.arc(x + Math.cos(a) * d2, y + Math.sin(a) * d2, rr2 * 0.45, 0, 7);
        c.fill();
      }
    }
    c.fillStyle = 'rgba(255,255,255,.28)';
    c.beginPath();
    c.ellipse(x - r * 0.18, y - r * 0.22, r * 0.22, r * 0.12, -0.5, 0, 7);
    c.fill();
  }
  /*
   * The paint on the ground, one coat for each colour: cells of the same colour run together like
   * wet paint. Drawn once into its own picture and again only when somebody paints.
   */
  const coat = {};
  function paintCoat(own, cellAt) {
    const key = me + PCOL.p1 + PCOL.p2 + Object.entries(own).join(';');
    if (coat.key === key) return coat.cv;
    const U = 72,
      W = PB.C * U,
      HH = PB.R * U,
      sheet = () => {
        const v = document.createElement('canvas');
        v.width = W;
        v.height = HH;
        return v;
      },
      all = coat.cv || sheet(),
      q = all.getContext('2d');
    q.clearRect(0, 0, W, HH);
    for (const n of [1, 2]) {
      const cells = Object.keys(own).filter(k => own[k] === n);
      if (!cells.length) continue;
      const col = n === 1 ? PCOL.p1 : PCOL.p2,
        shape = sheet(),
        m = shape.getContext('2d');
      m.fillStyle = m.strokeStyle = col;
      m.lineCap = 'round';
      for (const k of cells) {
        const [cx, cy] = k.split(',').map(Number),
          [x, y] = cellAt(cx, cy, U),
          R = rng(cx + 3, cy + 5, 11);
        m.beginPath();
        m.arc(x, y, U * 0.4, 0, 7);
        m.fill();
        const lobes = 5,
          turn = R() * 6.28;
        for (let i = 0; i < lobes; i++) {
          const a = turn + ((i + R() * 0.5) * 6.283) / lobes,
            d = U * (0.27 + R() * 0.17),
            r = U * (0.11 + R() * 0.11);
          m.beginPath();
          m.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r, 0, 7);
          m.fill();
        }
        const a = R() * 6.28;
        m.beginPath();
        m.arc(x + Math.cos(a) * U * 0.6, y + Math.sin(a) * U * 0.6, U * 0.055, 0, 7);
        m.fill();
        for (const [dx, dy, wide] of [
          [1, 0, 0.76],
          [0, 1, 0.76],
          [1, 1, 0.46],
          [-1, 1, 0.46],
        ]) {
          if (own[cx + dx + ',' + (cy + dy)] !== n) continue;
          const to = cellAt(cx + dx, cy + dy, U);
          m.lineWidth = U * wide;
          m.beginPath();
          m.moveTo(x, y);
          m.lineTo(to[0], to[1]);
          m.stroke();
        }
      }
      const tint = (style, dx, dy) => {
        const v = sheet(),
          b = v.getContext('2d');
        b.drawImage(shape, dx, dy);
        b.globalCompositeOperation = 'source-in';
        b.fillStyle = style;
        b.fillRect(0, 0, W, HH);
        return v;
      };
      /* a dark lower edge, a light upper edge and the colour between them: a thick wet coat */
      const wet = tint(shade(col, 0.42), 0, 0),
        w = wet.getContext('2d');
      w.globalCompositeOperation = 'source-atop';
      w.drawImage(tint(col, 0, 0), 0, U * 0.055);
      w.lineCap = 'round';
      w.strokeStyle = 'rgba(255,255,255,.5)';
      for (const k of cells) {
        const [cx, cy] = k.split(',').map(Number),
          R = rng(cx + 9, cy + 2, 5);
        if (R() < 0.45) continue;
        const [x, y] = cellAt(cx, cy, U),
          gx = x - U * (0.02 + R() * 0.2),
          gy = y - U * (0.06 + R() * 0.16);
        w.lineWidth = U * 0.055;
        w.beginPath();
        w.moveTo(gx, gy);
        w.lineTo(gx + U * (0.05 + R() * 0.12), gy - U * 0.03);
        w.stroke();
      }
      q.drawImage(tint(shade(col, -0.38), 0, 0), 0, U * 0.06);
      q.drawImage(wet, 0, 0);
    }
    coat.key = key;
    return (coat.cv = all);
  }
  function shade(h, f) {
    const n = parseInt(h.slice(1), 16),
      m = v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
    return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => m(v).toString(16).padStart(2, '0')).join('');
  }
  function heart(c, x, y, r) {
    c.beginPath();
    c.moveTo(x, y + r * 0.95);
    c.bezierCurveTo(x - r * 1.7, y - r * 0.15, x - r * 0.95, y - r * 1.25, x, y - r * 0.4);
    c.bezierCurveTo(x + r * 0.95, y - r * 1.25, x + r * 1.7, y - r * 0.15, x, y + r * 0.95);
    c.closePath();
  }
  // bright turf with mow stripes, netting round it
  function turf(c, S, H) {
    /* speedball field: stadium netting around, bright turf with mow stripes, white lines, team ends */
    if (!S.open) {
      const gr = c.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#1F5130');
      gr.addColorStop(1, '#123620');
      c.fillStyle = gr;
      c.fillRect(0, 0, 100, H);
      c.strokeStyle = 'rgba(255,255,255,.07)';
      c.lineWidth = 0.25;
      for (let x = -H; x < 100; x += 2.4) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x + H, H);
        c.moveTo(x + H, 0);
        c.lineTo(x, H);
        c.stroke();
      }
    }
    c.save();
  }
  // the pads where the teams start
  function spawnPads(self, c, S, cs) {
    /* spawn pads */
    for (const [p, row] of [
      ['p1', PB.R - 1],
      ['p2', 0],
    ]) {
      const [x, y] = self.cell(S, 3, row);
      c.strokeStyle = PCOL[p];
      c.lineWidth = cs * 0.07;
      c.beginPath();
      c.arc(x, y, cs * 0.4, 0, 7);
      c.stroke();
    }
  }
  // the inflatable bunkers: cans, pyramids, bricks
  function bunkers(self, c, S, { g, cs, W1, W2, NV, YL }) {
    for (const q of (g.cr || []).slice().sort((a, b) => self.cell(S, ...a)[1] - self.cell(S, ...b)[1])) {
      const [x, y] = self.cell(S, q[0], q[1]),
        v = (q[0] * 5 + q[1] * 3) % 3,
        s2 = cs * 1.16,
        im = pbImg(PBN[v]);
      if (im) {
        if (!im.complete || !im.naturalWidth) continue;
        const iw = cs * PBW[v],
          ih = (iw * im.naturalHeight) / im.naturalWidth,
          by = y + cs * 0.42;
        c.fillStyle = 'rgba(0,50,20,.30)';
        c.beginPath();
        c.ellipse(x + cs * 0.1, by - cs * 0.16, iw * 0.54, cs * 0.2, 0, 0, 7);
        c.fill();
        c.drawImage(im, x - iw / 2, by - ih, iw, ih);
        continue;
      }
      c.fillStyle = 'rgba(0,40,10,.28)';
      c.beginPath();
      c.ellipse(x + s2 * 0.12, y + s2 * 0.3, s2 * 0.44, s2 * 0.15, 0, 0, 7);
      c.fill();
      c.lineJoin = 'round';
      c.strokeStyle = NV;
      c.lineWidth = s2 * 0.035;
      if (v === 0) {
        /* can */ const rx = s2 * 0.32,
          ry = s2 * 0.11,
          top = y - s2 * 0.5,
          bot = y + s2 * 0.26;
        const g2 = c.createLinearGradient(x - rx, 0, x + rx, 0);
        g2.addColorStop(0, W2);
        g2.addColorStop(0.35, W1);
        g2.addColorStop(1, '#9EA5B8');
        c.fillStyle = g2;
        c.beginPath();
        c.moveTo(x - rx, top);
        c.lineTo(x - rx, bot);
        c.ellipse(x, bot, rx, ry, 0, Math.PI, 0, true);
        c.lineTo(x + rx, top);
        c.closePath();
        c.fill();
        c.stroke();
        c.save();
        c.clip();
        c.fillStyle = NV;
        c.fillRect(x - rx, y - s2 * 0.05, rx * 2, s2 * 0.12);
        c.fillStyle = YL;
        c.fillRect(x - rx, y - s2 * 0.32, rx * 2, s2 * 0.07);
        c.restore();
        c.fillStyle = W1;
        c.beginPath();
        c.ellipse(x, top, rx, ry, 0, 0, 7);
        c.fill();
        c.stroke();
        c.fillStyle = 'rgba(255,255,255,.8)';
        c.fillRect(x - rx * 0.55, top + ry, rx * 0.18, bot - top - ry * 1.5);
      } else if (v === 1) {
        // dorito
        const ax = x,
          ay = y - s2 * 0.58,
          lx = x - s2 * 0.42,
          rx2 = x + s2 * 0.42,
          by = y + s2 * 0.3,
          mx = x + s2 * 0.06;
        c.fillStyle = W1;
        c.beginPath();
        c.moveTo(ax, ay);
        c.lineTo(lx, by);
        c.lineTo(mx, by + s2 * 0.04);
        c.closePath();
        c.fill();
        c.fillStyle = W2;
        c.beginPath();
        c.moveTo(ax, ay);
        c.lineTo(mx, by + s2 * 0.04);
        c.lineTo(rx2, by);
        c.closePath();
        c.fill();
        c.fillStyle = NV;
        c.beginPath();
        c.moveTo(lx + s2 * 0.08, by - s2 * 0.12);
        c.lineTo(mx, by - s2 * 0.08);
        c.lineTo(rx2 - s2 * 0.08, by - s2 * 0.12);
        c.lineTo(rx2, by);
        c.lineTo(mx, by + s2 * 0.04);
        c.lineTo(lx, by);
        c.closePath();
        c.fill();
        c.beginPath();
        c.moveTo(ax, ay);
        c.lineTo(lx, by);
        c.lineTo(mx, by + s2 * 0.04);
        c.lineTo(rx2, by);
        c.closePath();
        c.stroke();
        c.beginPath();
        c.moveTo(ax, ay);
        c.lineTo(mx, by + s2 * 0.04);
        c.stroke();
        c.fillStyle = YL;
        c.beginPath();
        c.moveTo(ax - s2 * 0.06, ay + s2 * 0.3);
        c.lineTo(ax + s2 * 0.08, ay + s2 * 0.32);
        c.lineTo(ax + s2 * 0.1, ay + s2 * 0.4);
        c.lineTo(ax - s2 * 0.1, ay + s2 * 0.38);
        c.fill();
      } else {
        // brick
        const bw = s2 * 0.78,
          bh = s2 * 0.36,
          fh = s2 * 0.26,
          tx = x - bw / 2,
          ty = y - s2 * 0.32;
        c.fillStyle = W2;
        rr(c, tx, ty + bh * 0.5, bw, bh * 0.5 + fh, s2 * 0.1);
        c.fill();
        c.stroke();
        c.fillStyle = NV;
        c.fillRect(tx + s2 * 0.02, ty + bh + fh * 0.35, bw - s2 * 0.04, fh * 0.32);
        c.fillStyle = W1;
        rr(c, tx, ty, bw, bh, s2 * 0.1);
        c.fill();
        c.stroke();
        c.fillStyle = YL;
        c.fillRect(tx + bw * 0.38, ty + s2 * 0.04, bw * 0.24, bh - s2 * 0.08);
        c.fillStyle = 'rgba(255,255,255,.85)';
        c.fillRect(tx + s2 * 0.08, ty + s2 * 0.06, bw * 0.22, s2 * 0.05);
      }
    }
    for (const q of (g.spl || []).filter(s => pbIsCrate(g, s[0], s[1]))) {
      const [x, y] = self.cell(S, q[0], q[1]);
      splat(c, x, y - cs * 0.18, cs * 0.2, q[2] === 1 ? PCOL.p1 : PCOL.p2, 7);
    }
  }
  D.draw = function (c, S, t) {
    const g = S.g,
      H = S.H,
      G0 = this.geo(S),
      cs = G0.cs,
      P = S.play;
    turf(c, S, H);
    /* a hit shakes the field for a moment */
    if (P && (P.L.hit.p1 || P.L.hit.p2)) {
      const q = (performance.now() - P.t0) / 1000 - 1.05;
      if (q > 0 && q < 0.45) {
        const a = cs * 0.1 * Math.exp(-q * 9);
        c.translate(Math.sin(q * 90) * a, Math.cos(q * 74) * a);
      }
    }
    const x0 = G0.ox,
      y0 = G0.oy,
      w = cs * PB.C,
      h = cs * PB.R;
    c.fillStyle = 'rgba(0,0,0,.35)';
    rr(c, x0 - 1.6, y0 - cs * WALL - 0.2, w + 3.2, h + cs * (WALL + FOOT) + 0.6, 2.2);
    c.fill();
    c.fillStyle = shade('#F2559A', -0.32);
    rr(c, x0 - 1, y0 - cs * WALL + 0.3, w + 2, h + cs * (WALL + FOOT) - 0.6, 1.7);
    c.fill();
    {
      const n = 7,
        pw = (w + 1.2) / n,
        top = y0 - cs * WALL + 0.8,
        ph = cs * WALL - 0.8;
      for (let i = 0; i < n; i++) {
        const px = x0 - 0.6 + i * pw,
          pg = c.createLinearGradient(0, top, 0, top + ph);
        pg.addColorStop(0, i % 2 ? '#FFFFFF' : '#FF8FBF');
        pg.addColorStop(1, i % 2 ? '#E4DCEB' : '#EE5B9C');
        c.fillStyle = pg;
        rr(c, px + 0.12, top, pw - 0.24, ph + 0.6, 1.1);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.45)';
        rr(c, px + pw * 0.16, top + ph * 0.13, pw * 0.5, ph * 0.09, ph * 0.045);
        c.fill();
      }
    }
    c.drawImage(pbTurf(), x0, y0, w, h);
    c.save();
    c.beginPath();
    c.rect(x0, y0, w, h);
    c.clip();
    for (const [p, yy, dir] of [
      [me, y0 + h, -1],
      [other(me), y0, 1],
    ]) {
      const lg = c.createLinearGradient(0, yy, 0, yy + dir * cs * 1.6);
      lg.addColorStop(0, PCOL[p] + '38');
      lg.addColorStop(1, PCOL[p] + '00');
      c.fillStyle = lg;
      c.fillRect(x0, Math.min(yy, yy + dir * cs * 1.2), w, cs * 1.2);
      c.fillStyle = PCOL[p];
      c.fillRect(x0, dir < 0 ? yy - cs * 0.12 : yy, w, cs * 0.12);
    }
    /* the new paint shows once the shots have flown */
    let fresh = 0;
    if (P && performance.now() - P.t0 < 1050)
      for (const p of ['p1', 'p2']) {
        const r = pbRay(P.pre, P.L.to[p], (p === 'p1' ? P.L.a1 : P.L.a2).dir),
          o = P.L.to[other(p)],
          at = r.cells.findIndex(q => q[0] === o[0] && q[1] === o[1]);
        fresh += at >= 0 ? at + 1 : r.cells.length;
      }
    const own = {};
    for (const q of (g.ink || []).slice(0, fresh ? -fresh : undefined)) own[q[0] + ',' + q[1]] = q[2];
    for (const s2 of g.spl || []) if (!pbIsCrate(g, s2[0], s2[1])) own[s2[0] + ',' + s2[1]] = s2[2];
    c.drawImage(
      paintCoat(own, (cx, cy, u) =>
        me === 'p2' ? [(PB.C - 0.5 - cx) * u, (PB.R - 0.5 - cy) * u] : [(cx + 0.5) * u, (cy + 0.5) * u],
      ),
      x0,
      y0,
      w,
      h,
    );
    c.strokeStyle = 'rgba(255,255,255,.75)';
    c.lineWidth = 0.45;
    c.beginPath();
    c.moveTo(x0, y0 + h / 2);
    c.lineTo(x0 + w, y0 + h / 2);
    c.moveTo(50 + cs * 0.55, y0 + h / 2);
    c.arc(50, y0 + h / 2, cs * 0.55, 0, 7);
    c.stroke();
    /* the wall's shadow on the grass */
    const ws = c.createLinearGradient(0, y0, 0, y0 + cs * 0.3);
    ws.addColorStop(0, 'rgba(10,50,25,.4)');
    ws.addColorStop(1, 'rgba(10,50,25,0)');
    c.fillStyle = ws;
    c.fillRect(x0, y0, w, cs * 0.3);
    c.restore();
    spawnPads(this, c, S, cs);
    /* reach cells */
    const pl = ui.g.pb && ui.g.pb.id === g.id && ui.g.pb.rd === g.rd ? ui.g.pb : null,
      can = g.status === 'active' && !g['a' + me] && !P;
    if (can && !(pl && pl.to)) {
      for (const q of pbReach(g, g.pos[me], 2)) {
        const [x, y] = this.cell(S, q[0], q[1]);
        const pu = 0.5 + 0.5 * Math.sin(performance.now() / 320),
          k2 = 0.4 + 0.015 * pu;
        c.fillStyle = 'rgba(10,80,35,.30)';
        rr(c, x - cs * k2, y - cs * k2 + cs * 0.05, cs * k2 * 2, cs * k2 * 2, cs * 0.2);
        c.fill();
        c.fillStyle = 'rgba(176,255,170,' + (0.62 + 0.16 * pu) + ')';
        rr(c, x - cs * k2, y - cs * k2, cs * k2 * 2, cs * k2 * 2, cs * 0.2);
        c.fill();
        c.strokeStyle = '#fff';
        c.lineWidth = cs * 0.05;
        c.stroke();
      }
    }
    /* blocks: inflatable speedball bunkers (cans, dorito pyramids, bricks): white vinyl, navy bands, yellow sponsor stripe */
    const W1 = '#F7F8FB',
      W2 = '#C3C8D6',
      NV = '#23264A',
      YL = '#FFD60A';
    bunkers(this, c, S, { g, cs, W1, W2, NV, YL });
    /* players: their character with an ink tank, standing in a puddle of their colour */
    const player = (p, pos, alpha, mood, mo) => {
      mo = mo || { x: 0, y: 0, r: 0, k: 0.012 * Math.sin(performance.now() / 420 + (p === 'p1' ? 0 : 2)) };
      const [x, y] = pos,
        col = PCOL[p];
      c.globalAlpha = alpha;
      const PT = window.tintedSprite && tintedSprite('paint4', col);
      if (PT) {
        const w = cs * 0.95,
          h = (w * PT.height) / PT.width;
        c.drawImage(PT, x - w / 2, y + cs * 0.34 - h / 2, w, h);
      } else {
        c.fillStyle = 'rgba(0,0,0,.28)';
        c.beginPath();
        c.ellipse(x, y + cs * 0.34, cs * 0.32, cs * 0.1, 0, 0, 7);
        c.fill();
      }

      let im = null;
      attempt(() => (im = sfImgBB(p, mood || 'happy')));
      const bb = im && window.figureBox ? figureBox(im) : null,
        iw = (cs * 1.45 * 200) / (bb ? bb[1] - bb[0] : 200),
        top = im ? cs * 1.3 : cs * 0.92;
      if (im) {
        const ih = (iw * im._h) / 200;
        c.save();
        c.translate(x + mo.x, y + cs * 0.36 + mo.y);
        c.rotate(mo.r);
        c.scale(1 + mo.k * 0.8, 1 - mo.k);
        c.drawImage(im, -iw / 2, (-(bb ? bb[1] : im._h) * iw) / 200, iw, ih);
        c.restore();
      } else {
        c.fillStyle = col;
        c.beginPath();
        c.arc(x, y, cs * 0.32, 0, 7);
        c.fill();
      }
      if (mood === 'cry') splat(c, x + cs * 0.05, y - cs * 0.25, cs * 0.34, PCOL[other(p)], 9);
      const hp = g.hp[p] + (P && P.L.hit[p] && performance.now() - P.t0 < 1100 ? 1 : 0),
        hr = cs * 0.105,
        hy = Math.max(hr * 1.6, y - top - hr * 0.6);
      c.fillStyle = 'rgba(255,255,255,.94)';
      rr(c, x - hr * 4.3, hy - hr * 1.45, hr * 8.6, hr * 2.9, hr * 1.45);
      c.fill();
      for (let i = 0; i < 3; i++) {
        c.fillStyle = i < hp ? col : '#D5CFDA';
        heart(c, x + (i - 1) * hr * 2.55, hy, hr);
        c.fill();
      }
      c.globalAlpha = 1;
    };
    if (P) {
      const L = P.L,
        el = (performance.now() - P.t0) / 1000,
        e0 = Math.min(1, el / 0.5),
        e = e0 * e0 * (3 - 2 * e0);
      const shot = p => {
        const ray = pbRay(P.pre, L.to[p], (p === 'p1' ? L.a1 : L.a2).dir),
          o = other(p),
          hh = ray.cells.findIndex(q => q[0] === L.to[o][0] && q[1] === L.to[o][1]),
          A = this.cell(S, ...L.to[p]),
          B = this.cell(S, ...(hh >= 0 ? L.to[o] : ray.end)),
          D = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
        return { B, ux: (B[0] - A[0]) / D, uy: (B[1] - A[1]) / D };
      };
      for (const p of ['p1', 'p2']) {
        const a = this.cell(S, ...L.from[p]),
          b = this.cell(S, ...L.to[p]),
          dx = b[0] - a[0],
          D = Math.hypot(dx, b[1] - a[1]),
          n = Math.max(1, Math.round(D / cs)),
          mo = { x: 0, y: 0, r: 0, k: 0 };
        if (D > 0.1 && el < 0.5) {
          const w = Math.abs(Math.sin(Math.PI * e * n));
          mo.y = -cs * 0.17 * w;
          mo.k = 0.13 * (1 - w) * Math.min(1, el / 0.08) - 0.07 * w;
          mo.r =
            (dx > 0.1 ? 1 : dx < -0.1 ? -1 : 0) * 0.15 * Math.sin(Math.PI * e) + 0.05 * Math.sin(Math.PI * 2 * e * n);
        } else if (D > 0.1 && el < 0.8) {
          const q = el - 0.5;
          mo.k = 0.14 * Math.exp(-q * 14) * Math.cos(q * 34);
        }
        if (el > 0.44) {
          const z = shot(p),
            q = el - 0.6,
            kb = q < 0 ? (-(q + 0.16) / 0.16) * 0.03 : -Math.exp(-q * 9) * 0.13 * Math.min(1, q / 0.02);
          mo.x += z.ux * cs * kb;
          mo.y += z.uy * cs * kb * 0.6;
          mo.r +=
            (q < 0 ? (0.05 * (q + 0.16)) / 0.16 : -Math.exp(-q * 8) * 0.13) *
            (z.ux > 0.2 ? 1 : z.ux < -0.2 ? -1 : 0) *
            (q < 0 ? -1 : 1);
          if (q >= 0) mo.k += Math.exp(-q * 10) * 0.09;
        }
        if (L.hit[p] && el > 1.05) {
          const z = shot(other(p)),
            q = el - 1.05,
            g2 = Math.exp(-q * 4.5);
          mo.x += z.ux * cs * 0.2 * Math.min(1, q / 0.05) * g2;
          mo.y += z.uy * cs * 0.12 * Math.min(1, q / 0.05) * g2;
          mo.r += 0.2 * g2 * Math.cos(q * 17) * (z.ux < -0.2 ? -1 : 1) * Math.min(1, q / 0.04);
          mo.k += 0.1 * g2 * Math.cos(q * 24);
        }
        player(p, [a[0] + dx * e, a[1] + (b[1] - a[1]) * e], 1, el > 1.1 && L.hit[p] ? 'cry' : 'happy', mo);
      }
      if (el > 1.04 && el < 1.75) {
        const q = (el - 1.04) / 0.71,
          u = 1 - (1 - q) * (1 - q);
        for (const p of ['p1', 'p2']) {
          const z = shot(p),
            got = L.hit[other(p)],
            size = got ? 1.9 : 1,
            R = rng(Math.round(z.B[0] * 9), Math.round(z.B[1] * 9), 3);
          if (got && q < 0.5) {
            c.strokeStyle = '#fff';
            c.globalAlpha = 1 - q * 2;
            c.lineWidth = cs * 0.14 * (1 - q * 2);
            c.beginPath();
            c.arc(z.B[0], z.B[1] - cs * 0.2, cs * (0.3 + u * 1.1), 0, 7);
            c.stroke();
            c.globalAlpha = 1;
          }
          c.fillStyle = PCOL[p];
          for (let i = 0; i < (got ? 26 : 10); i++) {
            const a = R() * 6.283,
              d = cs * (0.18 + R() * 0.55) * u * size,
              hh = Math.sin(Math.PI * q) * cs * (0.1 + R() * 0.3) * size;
            c.beginPath();
            c.arc(
              z.B[0] + Math.cos(a) * d,
              z.B[1] + Math.sin(a) * d * 0.6 - hh - (got ? cs * 0.2 : 0),
              cs * (0.035 + R() * 0.05) * size * (1 - q * 0.8),
              0,
              7,
            );
            c.fill();
          }
        }
      }
      if (el > 0.6) {
        const f = Math.min(1, (el - 0.6) / 0.45);
        for (const p of ['p1', 'p2']) {
          const pre = P.pre,
            ray = pbRay(pre, L.to[p], (p === 'p1' ? L.a1 : L.a2).dir),
            o = other(p),
            hh = ray.cells.findIndex(q => q[0] === L.to[o][0] && q[1] === L.to[o][1]),
            end = hh >= 0 ? L.to[o] : ray.end,
            a = this.cell(S, ...L.to[p]),
            b = this.cell(S, ...end);
          const bx = a[0] + (b[0] - a[0]) * f,
            by = a[1] + (b[1] - a[1]) * f;
          c.strokeStyle = PCOL[p];
          c.globalAlpha = 0.8;
          c.lineWidth = cs * 0.2;
          c.lineCap = 'round';
          c.beginPath();
          {
            const tl = Math.min(1, Math.max(0, f - 0.35) + (Math.max(0, el - 1.05) / 0.11) * 0.35);
            if (tl < 1) {
              c.moveTo(a[0] + (b[0] - a[0]) * tl, a[1] + (b[1] - a[1]) * tl);
              c.lineTo(bx, by);
              c.stroke();
            }
          }
          c.globalAlpha = 1;
          const DT = window.tintedSprite && tintedSprite('paint5', PCOL[p]);
          if (DT && f < 1) {
            const w = cs * 0.34,
              h = (w * DT.height) / DT.width;
            c.save();
            c.translate(bx, by);
            c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2);
            c.drawImage(DT, -w / 2, -h * 0.62, w, h);
            c.restore();
          } else splat(c, bx, by, cs * 0.16, PCOL[p], 5);
        }
        if (!P.sh) {
          P.sh = 1;
          playEffect('thwip');
        }
      }
      if (el > 1.1 && !P.done) {
        P.done = 1;
        for (const p of ['p1', 'p2'])
          if (L.hit[p]) {
            const [x, y] = this.cell(S, ...L.to[p]);
            if (!S.open)
              tcvPop(
                S,
                'SPLAT!',
                Math.max(22, Math.min(78, x)),
                Math.max(12, y - cs * 1.5),
                p === me ? '#FF3B30' : '#fff',
                true,
              );
            playEffect('splash');
            hitFeel(p === me ? 'heavy' : 'light');
          }
        if (!L.hit.p1 && !L.hit.p2) tcvPop(S, 'Missed!', 50, G0.oy + cs * PB.R * 0.5, '#fff', true);
        setTimeout(() => {
          if (S.play === P) S.play = null;
        }, 1100);
      }
      this.turf(c, S, g);
      c.restore();
      return;
    }
    const myPos = pl && pl.to ? pl.to : g.pos[me];
    player(other(me), this.cell(S, ...g.pos[other(me)]), 1);
    if (pl && pl.to) player(me, this.cell(S, ...g.pos[me]), 0.35);
    player(me, this.cell(S, ...myPos), 1);
    const dir = (pl && pl.dir) || (g['a' + me] && g['a' + me].dir),
      from = g['a' + me] ? g['a' + me].to : myPos;
    if (g['a' + me]) player(me, this.cell(S, ...from), 1);
    if (dir) {
      const ray = pbRay(g, from, dir),
        a = this.cell(S, ...from),
        b = this.cell(S, ...(ray.cells.length ? ray.cells[ray.cells.length - 1] : from));
      c.strokeStyle = PCOL[me];
      c.globalAlpha = 0.85;
      c.lineWidth = cs * 0.1;
      c.lineCap = 'round';
      c.setLineDash([cs * 0.02, cs * 0.2]);
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
      c.setLineDash([]);
      c.globalAlpha = 1;
    }
    this.turf(c, S, g);
    c.restore();
  };
  /* turf meter: how much of the ground each colour holds */
  D.turf = function (c, S, g) {
    const G0 = this.geo(S),
      cnt = { 1: 0, 2: 0 },
      seen = {};
    for (const q of g.ink || []) {
      seen[q[0] + ',' + q[1]] = q[2];
    }
    for (const k in seen) cnt[seen[k]]++;
    const tot = PB.C * PB.R,
      a = cnt[1] / tot,
      b = cnt[2] / tot;
    if (!a && !b) return;
    const hh = G0.cs * 0.2,
      w = G0.cs * 5.4,
      x = 50 - w / 2,
      y = G0.oy + G0.cs * PB.R + G0.cs * (FOOT / 2) - hh / 2 - 0.2,
      m = me === 'p1' ? [a, PCOL.p1, b, PCOL.p2] : [b, PCOL.p2, a, PCOL.p1];
    c.save();
    c.fillStyle = 'rgba(255,255,255,.95)';
    rr(c, x - 0.6, y - 0.6, w + 1.2, hh + 1.2, hh / 2 + 0.6);
    c.fill();
    rr(c, x, y, w, hh, hh / 2);
    c.clip();
    c.fillStyle = '#E9E1EE';
    c.fillRect(x, y, w, hh);
    c.fillStyle = m[1];
    c.fillRect(x, y, w * m[0], hh);
    c.fillStyle = m[3];
    c.fillRect(x + w - w * m[2], y, w * m[2], hh);
    c.restore();
  };
})();

RULES['paint'] = [
  'Last one standing',
  'Each round, tap where to move (up to 2 squares), then tap a square to aim, then Fire.',
  'You both plan in secret. Then you both move and both shoot at once.',
  "Bunkers block paint. Three hits and you're out.",
];
