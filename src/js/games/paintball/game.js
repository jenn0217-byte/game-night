/* PAINTBALL (both plan a move and a shot in secret, then it all happens at once; 3 hits and you're out) */
const PAINTBALL_FIELD = {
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
function paintballCrates(seed) {
  const random = seededRandom(seed),
    set = new Set();
  const want = 9 + Math.floor(random() * 3);
  let tries = 0;
  while (set.size < want && tries++ < 200) {
    const c = Math.floor(random() * PAINTBALL_FIELD.C),
      r = 1 + Math.floor(random() * (PAINTBALL_FIELD.R - 2));
    if (r === PAINTBALL_FIELD.R - 1 || r === 0) continue;
    const k = c + ',' + r;
    const mk = PAINTBALL_FIELD.C - 1 - c + ',' + (PAINTBALL_FIELD.R - 1 - r);
    set.add(k);
    set.add(mk);
  }
  return [...set].map(k => k.split(',').map(Number));
}
function paintballIsCrate(game, c, r) {
  return (game.cr || []).some(q => q[0] === c && q[1] === r);
}
function paintballReach(game, from, steps) {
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
      if (
        n[0] < 0 ||
        n[1] < 0 ||
        n[0] >= PAINTBALL_FIELD.C ||
        n[1] >= PAINTBALL_FIELD.R ||
        paintballIsCrate(game, n[0], n[1]) ||
        seen[n + ''] != null
      )
        continue;
      seen[n + ''] = d + 1;
      q.push(n);
      out.push(n);
    }
  }
  return out;
}
function paintballRay(game, from, dir) {
  const cells = [];
  let c = from[0],
    r = from[1];
  for (let i = 0; i < 12; i++) {
    c += dir[0];
    r += dir[1];
    if (c < 0 || r < 0 || c >= PAINTBALL_FIELD.C || r >= PAINTBALL_FIELD.R) return { cells, end: [c, r], crate: null };
    if (paintballIsCrate(game, c, r)) return { cells, end: [c, r], crate: [c, r] };
    cells.push([c, r]);
  }
  return { cells, end: [c, r], crate: null };
}
function paintballResolve(game) {
  if (!game.ap1 || !game.ap2 || game.status !== 'active') return null;
  let to = { p1: game.ap1.to, p2: game.ap2.to };
  if (to.p1[0] === to.p2[0] && to.p1[1] === to.p2[1]) to = { p1: game.pos.p1, p2: game.pos.p2 };
  const hit = { p1: 0, p2: 0 },
    rays = {},
    spl = (game.spl || []).slice();
  for (const seat of ['p1', 'p2']) {
    const opponent = other(seat),
      ray = paintballRay(game, to[seat], game['a' + seat].dir),
      h = ray.cells.findIndex(cell => cell[0] === to[opponent][0] && cell[1] === to[opponent][1]);
    rays[seat] = { ...ray, hitAt: h };
    if (h >= 0) hit[opponent] = 1;
    else if (ray.crate) spl.push([...ray.crate, seat === 'p1' ? 1 : 2]);
  }
  const ink = (game.ink || []).slice();
  for (const seat of ['p1', 'p2']) {
    const ray = rays[seat],
      count = ray.hitAt >= 0 ? ray.hitAt + 1 : ray.cells.length;
    ray.cells.slice(0, count).forEach(cell => ink.push([cell[0], cell[1], seat === 'p1' ? 1 : 2]));
  }
  const hearts = { p1: game.hp.p1 - hit.p1, p2: game.hp.p2 - hit.p2 },
    patch = {
      pos: to,
      hp: hearts,
      ap1: null,
      ap2: null,
      rd: (game.rd || 1) + 1,
      spl: spl.slice(-30),
      ink: ink.slice(-140),
      last: { k: Date.now(), from: game.pos, to, a1: game.ap1, a2: game.ap2, hit },
    };
  if (hearts.p1 <= 0 || hearts.p2 <= 0) {
    patch.status = 'done';
    patch.winner = hearts.p1 <= 0 && hearts.p2 <= 0 ? 'tie' : hearts.p1 <= 0 ? 'p2' : 'p1';
  } else if (patch.rd > 20) {
    patch.status = 'done';
    patch.winner = hearts.p1 > hearts.p2 ? 'p1' : hearts.p2 > hearts.p1 ? 'p2' : 'tie';
  }
  return patch;
}
function paintballNew() {
  const seed = Math.floor(Math.random() * 2147483646) + 1;
  return {
    seed,
    cr: paintballCrates(seed),
    pos: { p1: [3, PAINTBALL_FIELD.R - 1], p2: [3, 0] },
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
    await create(base('paint', paintballNew()));
  },
  myMove: game => game.status === 'active' && !game['a' + me],
  sub: game => `${nameOf('p1')} ${game.hp.p1}♥ · ${nameOf('p2')} ${game.hp.p2}♥`,
  view(game) {
    const opp = other(me),
      mineIn = !!game['a' + me],
      theirsIn = !!game['a' + opp],
      can = game.status === 'active' && !mineIn,
      plan = ui.g.pb && ui.g.pb.id === game.id && ui.g.pb.rd === game.rd ? ui.g.pb : null;
    const step = !plan || !plan.to ? 1 : !plan.dir ? 2 : 3;
    const cap = turnCanvasCaption(
      game,
      can ? (step === 1 ? '1. Pick where to move' : step === 2 ? '2. Pick where to shoot' : 'Ready?') : null,
      mineIn ? (theirsIn ? 'Splat!' : 'Locked in · waiting...') : null,
    );
    const last = game.last,
      res =
        last && !can
          ? ''
          : last
            ? last.hit[opp] && last.hit[me]
              ? 'You both got hit!'
              : last.hit[opp]
                ? 'You hit them!'
                : last.hit[me]
                  ? 'You got hit!'
                  : 'Nobody got hit'
            : '';
    const note =
      game.status === 'done'
        ? ''
        : can
          ? step === 1
            ? `${res ? res + ' · ' : ''}Tap a light square (or stay put)`
            : step === 2
              ? 'Tap any square to aim that way'
              : 'Tap Fire to lock it in'
          : `Round ${game.rd}${theirsIn ? '' : ' · ' + esc(nameOf(opp)) + ' is planning'}`;
    const foot = can
      ? `<div class="tkbar"><button class="btn tkgo" data-act="paint-go" ${step < 3 ? 'disabled' : ''}>Fire!</button><button class="tkw" data-act="paint-clear">Start over</button></div>`
      : game.status === 'active'
        ? '<div class="tkbar" style="visibility:hidden" aria-hidden="true"><button class="btn tkgo" disabled>Fire!</button></div>' // keeps the field where it is between two rounds
        : turnCanvasFoot(game, 'paint');
    return turnCanvasHtml(game, 'Paintball', 'pbsc', cap, note, can, game.status === 'active' && !theirsIn, foot);
  },
  after(game) {
    showRematchToast(game);
    mountTurnCanvas(game, turnCanvasGames.paint);
    const p = paintballResolve(game);
    if (p && !ui.g.pbBusy) {
      const ok = me === 'p1' || (ui.g.pbWait && Date.now() - ui.g.pbWait > 2500);
      if (!ui.g.pbWait) ui.g.pbWait = Date.now();
      if (ok) {
        ui.g.pbBusy = 1;
        store.update(game.id, p).finally(() => {
          ui.g.pbBusy = 0;
          ui.g.pbWait = 0;
        });
      } else setTimeout(() => render(), 2700);
    }
  },
  async act(a, t, game) {
    if (a === 'paint-start') return this.start();
    if (!game) return;
    if (a === 'paint-again') {
      await startRematch(game, () => this.start());
      return;
    }
    if (game.status !== 'active' || game['a' + me]) return;
    if (a === 'paint-clear') {
      ui.g.pb = null;
      render();
      return;
    }
    if (a === 'paint-cell') {
      const c = +t.c,
        r = +t.r,
        plan =
          ui.g.pb && ui.g.pb.id === game.id && ui.g.pb.rd === game.rd
            ? ui.g.pb
            : (ui.g.pb = { id: game.id, rd: game.rd });
      if (!plan.to) {
        if (paintballReach(game, game.pos[me], 2).some(q => q[0] === c && q[1] === r)) {
          plan.to = [c, r];
          playEffect('tick');
        } else {
          toast('Tap one of the light squares');
          return;
        }
      } else {
        const dx = c - plan.to[0],
          dy = r - plan.to[1];
        if (!dx && !dy) {
          plan.to = null;
          plan.dir = null;
          render();
          return;
        }
        const ang = Math.atan2(dy, dx),
          k = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8,
          map = [2, 3, 4, 5, 6, 7, 0, 1];
        plan.dir = PAINTBALL_FIELD.DIRS[map[k]];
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
      const ng = { ...game, ['a' + me]: plan },
        p = paintballResolve(ng);
      await upd(game, p ? { ...p, ['a' + me]: null } : { ['a' + me]: plan });
    }
  },
};
turnCanvasGames.paint = {
  init(state, game) {
    state.seenK = game.last ? game.last.k : 0;
  },
  sync(state, game) {
    if (game.last && game.last.k !== state.seenK) {
      state.seenK = game.last.k;
      state.play = { L: game.last, t0: performance.now(), pre: { ...game, cr: game.cr } };
    }
  },
  geo(state) {
    const cs = Math.min(100 / PAINTBALL_FIELD.C, (state.H - 4) / PAINTBALL_FIELD.R),
      ox = (100 - cs * PAINTBALL_FIELD.C) / 2,
      oy = (state.H - cs * PAINTBALL_FIELD.R) / 2;
    return { cs, ox, oy };
  },
  cell(state, c, r) {
    const geometry = this.geo(state),
      cc = me === 'p2' ? PAINTBALL_FIELD.C - 1 - c : c,
      rr = me === 'p2' ? PAINTBALL_FIELD.R - 1 - r : r;
    return [geometry.ox + cc * geometry.cs + geometry.cs / 2, geometry.oy + rr * geometry.cs + geometry.cs / 2];
  },
  down(state, p) {
    const game = state.g;
    if (!game || game.status !== 'active' || game['a' + me] || state.play) return;
    const geometry = this.geo(state);
    let c = Math.floor((p.x - geometry.ox) / geometry.cs),
      r = Math.floor((p.y - geometry.oy) / geometry.cs);
    if (ui.g.pb && ui.g.pb.id === game.id && ui.g.pb.rd === game.rd && ui.g.pb.to) {
      // aiming is only a direction: a tap past the edge, such as on the other player's head, counts too
      c = Math.max(0, Math.min(PAINTBALL_FIELD.C - 1, c));
      r = Math.max(0, Math.min(PAINTBALL_FIELD.R - 1, r));
    } else if (c < 0 || r < 0 || c >= PAINTBALL_FIELD.C || r >= PAINTBALL_FIELD.R) return;
    if (me === 'p2') {
      c = PAINTBALL_FIELD.C - 1 - c;
      r = PAINTBALL_FIELD.R - 1 - r;
    }
    G.paint.act('paint-cell', { c, r }, game);
  },
};

/*
 * Paintball v2 look: Splatoon-style turf. Concrete arena, every shot paints the ground it crosses in
 * your colour (kept on the game as g.ink), bold ink splats with drips, chunky metal blocks with
 * hazard tops, your own characters with ink tanks, ink-blob shots with trails. Rules unchanged.
 */
(() => {
  const paint = turnCanvasGames.paint;
  const paintballPictures = {};
  /* modelled bunkers + a turf picture drawn once; the old drawings stay as the fallback */
  const paintballImages = {},
    PAINTBALL_PICTURE_NAMES = ['pb_can', 'pb_pyr', 'pb_brick'],
    PAINTBALL_PICTURE_WIDTHS = [0.8, 1.14, 1.12];
  const paintballPicture = n => {
    const u = (window.GameArt || {})[n];
    if (!u) return null;
    let o = paintballImages[n];
    if (!o) {
      o = paintballImages[n] = new Image();
      o.onerror = () => {
        o.bad = 1;
      };
      o.src = u;
    }
    return o.bad ? null : o;
  };
  const paintballTurf = () => {
    if (paintballPictures.T) return paintballPictures.T;
    const canvas = document.createElement('canvas'),
      R = rng(3, 5, 9);
    canvas.width = PAINTBALL_FIELD.C * 80;
    canvas.height = PAINTBALL_FIELD.R * 80;
    const ctx = canvas.getContext('2d');
    for (let r = 0; r < PAINTBALL_FIELD.R; r++) {
      const gradient = ctx.createLinearGradient(0, r * 80, 0, r * 80 + 80);
      gradient.addColorStop(0, r % 2 ? '#45B257' : '#5CCB69');
      gradient.addColorStop(1, r % 2 ? '#3CA54E' : '#50BF5F');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, r * 80, canvas.width, 81);
    }
    ctx.lineCap = 'round';
    for (let i = 0; i < 2600; i++) {
      const x = R() * canvas.width,
        y = R() * canvas.height,
        l = 4 + R() * 7,
        a = (R() - 0.5) * 5;
      ctx.strokeStyle = R() < 0.5 ? 'rgba(20,95,45,.20)' : 'rgba(190,255,170,.20)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + a, y - l);
      ctx.stroke();
    }
    /* soft patches, worn places at both ends and in the middle, sun from the upper left */
    for (let i = 0; i < 46; i++) {
      const x = R() * canvas.width,
        y = R() * canvas.height,
        rad = 50 + R() * 130,
        soft = ctx.createRadialGradient(x, y, 0, x, y, rad),
        tone = ['190,255,150', '10,96,48'][i % 2];
      soft.addColorStop(0, `rgba(${tone},${0.05 + R() * 0.06})`);
      soft.addColorStop(1, `rgba(${tone},0)`);
      ctx.fillStyle = soft;
      ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    const sun = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    sun.addColorStop(0, 'rgba(255,255,200,.16)');
    sun.addColorStop(0.5, 'rgba(255,246,180,0)');
    sun.addColorStop(1, 'rgba(0,60,50,.16)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    /* the padded sides throw a little shade on the grass */
    for (const [x, to] of [
      [0, 34],
      [canvas.width, canvas.width - 34],
    ]) {
      const edge = ctx.createLinearGradient(x, 0, to, 0);
      edge.addColorStop(0, 'rgba(8,50,28,.34)');
      edge.addColorStop(1, 'rgba(8,50,28,0)');
      ctx.fillStyle = edge;
      ctx.fillRect(Math.min(x, to), 0, 34, canvas.height);
    }
    return (paintballPictures.T = canvas);
  };
  /* above the field stands a padded wall, so a character in the far row is in front of something */
  const WALL = 0.82,
    FOOT = 0.56;
  paint.geo = function (state) {
    const cs = Math.min(96 / PAINTBALL_FIELD.C, (state.H - 1) / (PAINTBALL_FIELD.R + WALL + FOOT)),
      ox = (100 - cs * PAINTBALL_FIELD.C) / 2,
      oy = Math.max(0.5, (state.H - cs * (PAINTBALL_FIELD.R + WALL + FOOT)) / 2) + cs * WALL;
    return { cs, ox, oy };
  };
  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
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
  function splat(ctx, x, y, random, col, seed, big) {
    const randomNow = rng(Math.round(x * 10), Math.round(y * 10), seed || 1);
    const T = window.tintedSprite && tintedSprite('paint3', col);
    if (T) {
      const w = random * 2.5;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(randomNow() * 6.283);
      ctx.drawImage(T, -w / 2, ((-w / 2) * T.height) / T.width, w, (w * T.height) / T.width);
      ctx.restore();
      return;
    }
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x, y, random * 0.62, 0, 7);
    ctx.fill();
    const n = big ? 9 : 6;
    for (let i = 0; i < n; i++) {
      const a = randomNow() * 6.283,
        d = random * (0.45 + randomNow() * 0.5),
        rr2 = random * (0.16 + randomNow() * 0.22);
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, rr2, 0, 7);
      ctx.fill();
      if (randomNow() < 0.5) {
        const d2 = d + rr2 + random * (0.15 + randomNow() * 0.3);
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * d2, y + Math.sin(a) * d2, rr2 * 0.45, 0, 7);
        ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,.28)';
    ctx.beginPath();
    ctx.ellipse(x - random * 0.18, y - random * 0.22, random * 0.22, random * 0.12, -0.5, 0, 7);
    ctx.fill();
  }
  /*
   * The paint on the ground, one coat for each colour: cells of the same colour run together like
   * wet paint. Drawn once into its own picture and again only when somebody paints.
   */
  const coat = {};
  function paintCoat(own, cellAt) {
    const key = me + PLAYER_COLORS.p1 + PLAYER_COLORS.p2 + Object.entries(own).join(';');
    if (coat.key === key) return coat.cv;
    const unit = 72,
      W = PAINTBALL_FIELD.C * unit,
      HH = PAINTBALL_FIELD.R * unit,
      sheet = () => {
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = HH;
        return canvas;
      },
      all = coat.cv || sheet(),
      ctx = all.getContext('2d');
    ctx.clearRect(0, 0, W, HH);
    for (const n of [1, 2]) {
      const cells = Object.keys(own).filter(k => own[k] === n);
      if (!cells.length) continue;
      const col = n === 1 ? PLAYER_COLORS.p1 : PLAYER_COLORS.p2,
        shape = sheet(),
        context = shape.getContext('2d');
      context.fillStyle = context.strokeStyle = col;
      context.lineCap = 'round';
      for (const cell of cells) {
        const [cx, cy] = cell.split(',').map(Number),
          [x, y] = cellAt(cx, cy, unit),
          random = rng(cx + 3, cy + 5, 11);
        context.beginPath();
        context.arc(x, y, unit * 0.4, 0, 7);
        context.fill();
        const lobes = 5,
          turn = random() * 6.28;
        for (let i = 0; i < lobes; i++) {
          const a = turn + ((i + random() * 0.5) * 6.283) / lobes,
            d = unit * (0.27 + random() * 0.17),
            r = unit * (0.11 + random() * 0.11);
          context.beginPath();
          context.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r, 0, 7);
          context.fill();
        }
        const a = random() * 6.28;
        context.beginPath();
        context.arc(x + Math.cos(a) * unit * 0.6, y + Math.sin(a) * unit * 0.6, unit * 0.055, 0, 7);
        context.fill();
        for (const [dx, dy, wide] of [
          [1, 0, 0.76],
          [0, 1, 0.76],
          [1, 1, 0.46],
          [-1, 1, 0.46],
        ]) {
          if (own[cx + dx + ',' + (cy + dy)] !== n) continue;
          const cell = cellAt(cx + dx, cy + dy, unit);
          context.lineWidth = unit * wide;
          context.beginPath();
          context.moveTo(x, y);
          context.lineTo(cell[0], cell[1]);
          context.stroke();
        }
      }
      const tint = (style, dx, dy) => {
        const canvas = sheet(),
          ctx = canvas.getContext('2d');
        ctx.drawImage(shape, dx, dy);
        ctx.globalCompositeOperation = 'source-in';
        ctx.fillStyle = style;
        ctx.fillRect(0, 0, W, HH);
        return canvas;
      };
      /* a dark lower edge, a light upper edge and the colour between them: a thick wet coat */
      const wet = tint(shade(col, 0.42), 0, 0),
        w = wet.getContext('2d');
      w.globalCompositeOperation = 'source-atop';
      w.drawImage(tint(col, 0, 0), 0, unit * 0.055);
      w.lineCap = 'round';
      w.strokeStyle = 'rgba(255,255,255,.5)';
      for (const cell of cells) {
        const [cx, cy] = cell.split(',').map(Number),
          R = rng(cx + 9, cy + 2, 5);
        if (R() < 0.45) continue;
        const [x, y] = cellAt(cx, cy, unit),
          gx = x - unit * (0.02 + R() * 0.2),
          gy = y - unit * (0.06 + R() * 0.16);
        w.lineWidth = unit * 0.055;
        w.beginPath();
        w.moveTo(gx, gy);
        w.lineTo(gx + unit * (0.05 + R() * 0.12), gy - unit * 0.03);
        w.stroke();
      }
      ctx.drawImage(tint(shade(col, -0.38), 0, 0), 0, unit * 0.06);
      ctx.drawImage(wet, 0, 0);
    }
    coat.key = key;
    return (coat.cv = all);
  }
  function shade(h, f) {
    const n = parseInt(h.slice(1), 16),
      m = v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
    return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => m(v).toString(16).padStart(2, '0')).join('');
  }
  function heart(ctx, x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.95);
    ctx.bezierCurveTo(x - r * 1.7, y - r * 0.15, x - r * 0.95, y - r * 1.25, x, y - r * 0.4);
    ctx.bezierCurveTo(x + r * 0.95, y - r * 1.25, x + r * 1.7, y - r * 0.15, x, y + r * 0.95);
    ctx.closePath();
  }
  // bright turf with mow stripes, netting round it
  function turf(ctx, state, H) {
    /* speedball field: stadium netting around, bright turf with mow stripes, white lines, team ends */
    if (!state.open) {
      const gradient = ctx.createLinearGradient(0, 0, 0, H);
      gradient.addColorStop(0, '#1F5130');
      gradient.addColorStop(1, '#123620');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 100, H);
      ctx.strokeStyle = 'rgba(255,255,255,.07)';
      ctx.lineWidth = 0.25;
      for (let x = -H; x < 100; x += 2.4) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + H, H);
        ctx.moveTo(x + H, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
    }
    ctx.save();
  }
  // the pads where the teams start
  function spawnPads(self, ctx, state, cellSize) {
    /* spawn pads */
    for (const [p, row] of [
      ['p1', PAINTBALL_FIELD.R - 1],
      ['p2', 0],
    ]) {
      const [x, y] = self.cell(state, 3, row);
      ctx.strokeStyle = PLAYER_COLORS[p];
      ctx.lineWidth = cellSize * 0.07;
      ctx.beginPath();
      ctx.arc(x, y, cellSize * 0.4, 0, 7);
      ctx.stroke();
    }
  }
  // the inflatable bunkers: cans, pyramids, bricks
  function bunkers(self, ctx, state, { g: game, cs: cellSize, W1, W2, NV, YL }) {
    for (const q of (game.cr || []).slice().sort((a, b) => self.cell(state, ...a)[1] - self.cell(state, ...b)[1])) {
      const [x, y] = self.cell(state, q[0], q[1]),
        v = (q[0] * 5 + q[1] * 3) % 3,
        size = cellSize * 1.16,
        picture = paintballPicture(PAINTBALL_PICTURE_NAMES[v]);
      if (picture) {
        if (!picture.complete || !picture.naturalWidth) continue;
        const iw = cellSize * PAINTBALL_PICTURE_WIDTHS[v],
          ih = (iw * picture.naturalHeight) / picture.naturalWidth,
          by = y + cellSize * 0.42;
        ctx.fillStyle = 'rgba(0,50,20,.30)';
        ctx.beginPath();
        ctx.ellipse(x + cellSize * 0.1, by - cellSize * 0.16, iw * 0.54, cellSize * 0.2, 0, 0, 7);
        ctx.fill();
        ctx.drawImage(picture, x - iw / 2, by - ih, iw, ih);
        continue;
      }
      ctx.fillStyle = 'rgba(0,40,10,.28)';
      ctx.beginPath();
      ctx.ellipse(x + size * 0.12, y + size * 0.3, size * 0.44, size * 0.15, 0, 0, 7);
      ctx.fill();
      ctx.lineJoin = 'round';
      ctx.strokeStyle = NV;
      ctx.lineWidth = size * 0.035;
      if (v === 0) {
        /* can */ const rx = size * 0.32,
          ry = size * 0.11,
          top = y - size * 0.5,
          bot = y + size * 0.26;
        const gradient = ctx.createLinearGradient(x - rx, 0, x + rx, 0);
        gradient.addColorStop(0, W2);
        gradient.addColorStop(0.35, W1);
        gradient.addColorStop(1, '#9EA5B8');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(x - rx, top);
        ctx.lineTo(x - rx, bot);
        ctx.ellipse(x, bot, rx, ry, 0, Math.PI, 0, true);
        ctx.lineTo(x + rx, top);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.clip();
        ctx.fillStyle = NV;
        ctx.fillRect(x - rx, y - size * 0.05, rx * 2, size * 0.12);
        ctx.fillStyle = YL;
        ctx.fillRect(x - rx, y - size * 0.32, rx * 2, size * 0.07);
        ctx.restore();
        ctx.fillStyle = W1;
        ctx.beginPath();
        ctx.ellipse(x, top, rx, ry, 0, 0, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.8)';
        ctx.fillRect(x - rx * 0.55, top + ry, rx * 0.18, bot - top - ry * 1.5);
      } else if (v === 1) {
        // dorito
        const ax = x,
          ay = y - size * 0.58,
          lx = x - size * 0.42,
          rx2 = x + size * 0.42,
          by = y + size * 0.3,
          mx = x + size * 0.06;
        ctx.fillStyle = W1;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(lx, by);
        ctx.lineTo(mx, by + size * 0.04);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = W2;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(mx, by + size * 0.04);
        ctx.lineTo(rx2, by);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = NV;
        ctx.beginPath();
        ctx.moveTo(lx + size * 0.08, by - size * 0.12);
        ctx.lineTo(mx, by - size * 0.08);
        ctx.lineTo(rx2 - size * 0.08, by - size * 0.12);
        ctx.lineTo(rx2, by);
        ctx.lineTo(mx, by + size * 0.04);
        ctx.lineTo(lx, by);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(lx, by);
        ctx.lineTo(mx, by + size * 0.04);
        ctx.lineTo(rx2, by);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(mx, by + size * 0.04);
        ctx.stroke();
        ctx.fillStyle = YL;
        ctx.beginPath();
        ctx.moveTo(ax - size * 0.06, ay + size * 0.3);
        ctx.lineTo(ax + size * 0.08, ay + size * 0.32);
        ctx.lineTo(ax + size * 0.1, ay + size * 0.4);
        ctx.lineTo(ax - size * 0.1, ay + size * 0.38);
        ctx.fill();
      } else {
        // brick
        const bw = size * 0.78,
          bh = size * 0.36,
          fh = size * 0.26,
          tx = x - bw / 2,
          ty = y - size * 0.32;
        ctx.fillStyle = W2;
        roundRectPath(ctx, tx, ty + bh * 0.5, bw, bh * 0.5 + fh, size * 0.1);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = NV;
        ctx.fillRect(tx + size * 0.02, ty + bh + fh * 0.35, bw - size * 0.04, fh * 0.32);
        ctx.fillStyle = W1;
        roundRectPath(ctx, tx, ty, bw, bh, size * 0.1);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = YL;
        ctx.fillRect(tx + bw * 0.38, ty + size * 0.04, bw * 0.24, bh - size * 0.08);
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        ctx.fillRect(tx + size * 0.08, ty + size * 0.06, bw * 0.22, size * 0.05);
      }
    }
    for (const q of (game.spl || []).filter(s => paintballIsCrate(game, s[0], s[1]))) {
      const [x, y] = self.cell(state, q[0], q[1]);
      splat(ctx, x, y - cellSize * 0.18, cellSize * 0.2, q[2] === 1 ? PLAYER_COLORS.p1 : PLAYER_COLORS.p2, 7);
    }
  }
  paint.draw = function (ctx, state, t) {
    const game = state.g,
      height = state.H,
      geometry = this.geo(state),
      cellSize = geometry.cs,
      play = state.play;
    turf(ctx, state, height);
    /* a hit shakes the field for a moment */
    if (play && !LESS_MOTION && (play.L.hit.p1 || play.L.hit.p2)) {
      const q = (performance.now() - play.t0) / 1000 - 1.05;
      if (q > 0 && q < 0.45) {
        const a = cellSize * 0.1 * Math.exp(-q * 9);
        ctx.translate(Math.sin(q * 90) * a, Math.cos(q * 74) * a);
      }
    }
    const x0 = geometry.ox,
      y0 = geometry.oy,
      w = cellSize * PAINTBALL_FIELD.C,
      h = cellSize * PAINTBALL_FIELD.R;
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    roundRectPath(ctx, x0 - 1.6, y0 - cellSize * WALL - 0.2, w + 3.2, h + cellSize * (WALL + FOOT) + 0.6, 2.2);
    ctx.fill();
    ctx.fillStyle = shade('#F2559A', -0.32);
    roundRectPath(ctx, x0 - 1, y0 - cellSize * WALL + 0.3, w + 2, h + cellSize * (WALL + FOOT) - 0.6, 1.7);
    ctx.fill();
    {
      const n = 7,
        pw = (w + 1.2) / n,
        top = y0 - cellSize * WALL + 0.8,
        ph = cellSize * WALL - 0.8;
      for (let i = 0; i < n; i++) {
        const px = x0 - 0.6 + i * pw,
          gradient = ctx.createLinearGradient(0, top, 0, top + ph);
        gradient.addColorStop(0, i % 2 ? '#FFFFFF' : '#FF8FBF');
        gradient.addColorStop(1, i % 2 ? '#E4DCEB' : '#EE5B9C');
        ctx.fillStyle = gradient;
        roundRectPath(ctx, px + 0.12, top, pw - 0.24, ph + 0.6, 1.1);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.45)';
        roundRectPath(ctx, px + pw * 0.16, top + ph * 0.13, pw * 0.5, ph * 0.09, ph * 0.045);
        ctx.fill();
      }
    }
    ctx.drawImage(paintballTurf(), x0, y0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, w, h);
    ctx.clip();
    for (const [p, yy, dir] of [
      [me, y0 + h, -1],
      [other(me), y0, 1],
    ]) {
      const gradient = ctx.createLinearGradient(0, yy, 0, yy + dir * cellSize * 1.6);
      gradient.addColorStop(0, PLAYER_COLORS[p] + '38');
      gradient.addColorStop(1, PLAYER_COLORS[p] + '00');
      ctx.fillStyle = gradient;
      ctx.fillRect(x0, Math.min(yy, yy + dir * cellSize * 1.2), w, cellSize * 1.2);
      ctx.fillStyle = PLAYER_COLORS[p];
      ctx.fillRect(x0, dir < 0 ? yy - cellSize * 0.12 : yy, w, cellSize * 0.12);
    }
    /* the new paint shows once the shots have flown */
    let fresh = 0;
    if (play && performance.now() - play.t0 < 1050)
      for (const seat of ['p1', 'p2']) {
        const r = paintballRay(play.pre, play.L.to[seat], (seat === 'p1' ? play.L.a1 : play.L.a2).dir),
          o = play.L.to[other(seat)],
          at = r.cells.findIndex(cell => cell[0] === o[0] && cell[1] === o[1]);
        fresh += at >= 0 ? at + 1 : r.cells.length;
      }
    const own = {};
    for (const q of (game.ink || []).slice(0, fresh ? -fresh : undefined)) own[q[0] + ',' + q[1]] = q[2];
    for (const s2 of game.spl || []) if (!paintballIsCrate(game, s2[0], s2[1])) own[s2[0] + ',' + s2[1]] = s2[2];
    ctx.drawImage(
      paintCoat(own, (cx, cy, u) =>
        me === 'p2'
          ? [(PAINTBALL_FIELD.C - 0.5 - cx) * u, (PAINTBALL_FIELD.R - 0.5 - cy) * u]
          : [(cx + 0.5) * u, (cy + 0.5) * u],
      ),
      x0,
      y0,
      w,
      h,
    );
    ctx.strokeStyle = 'rgba(255,255,255,.75)';
    ctx.lineWidth = 0.45;
    ctx.beginPath();
    ctx.moveTo(x0, y0 + h / 2);
    ctx.lineTo(x0 + w, y0 + h / 2);
    ctx.moveTo(50 + cellSize * 0.55, y0 + h / 2);
    ctx.arc(50, y0 + h / 2, cellSize * 0.55, 0, 7);
    ctx.stroke();
    /* the wall's shadow on the grass */
    const gradient = ctx.createLinearGradient(0, y0, 0, y0 + cellSize * 0.3);
    gradient.addColorStop(0, 'rgba(10,50,25,.4)');
    gradient.addColorStop(1, 'rgba(10,50,25,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(x0, y0, w, cellSize * 0.3);
    ctx.restore();
    spawnPads(this, ctx, state, cellSize);
    /* reach cells */
    const plan = ui.g.pb && ui.g.pb.id === game.id && ui.g.pb.rd === game.rd ? ui.g.pb : null,
      can = game.status === 'active' && !game['a' + me] && !play;
    if (can && !(plan && plan.to)) {
      for (const q of paintballReach(game, game.pos[me], 2)) {
        const [x, y] = this.cell(state, q[0], q[1]);
        const pu = 0.5 + 0.5 * Math.sin(performance.now() / 320),
          k2 = 0.4 + 0.015 * pu;
        ctx.fillStyle = 'rgba(10,80,35,.30)';
        roundRectPath(
          ctx,
          x - cellSize * k2,
          y - cellSize * k2 + cellSize * 0.05,
          cellSize * k2 * 2,
          cellSize * k2 * 2,
          cellSize * 0.2,
        );
        ctx.fill();
        ctx.fillStyle = 'rgba(176,255,170,' + (0.62 + 0.16 * pu) + ')';
        roundRectPath(ctx, x - cellSize * k2, y - cellSize * k2, cellSize * k2 * 2, cellSize * k2 * 2, cellSize * 0.2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = cellSize * 0.05;
        ctx.stroke();
      }
    }
    /* blocks: inflatable speedball bunkers (cans, dorito pyramids, bricks): white vinyl, navy bands, yellow sponsor stripe */
    const W1 = '#F7F8FB',
      W2 = '#C3C8D6',
      NV = '#23264A',
      YL = '#FFD60A';
    bunkers(this, ctx, state, { g: game, cs: cellSize, W1, W2, NV, YL });
    /* players: their character with an ink tank, standing in a puddle of their colour */
    const player = (seat, pos, alpha, mood, motion) => {
      motion = motion || { x: 0, y: 0, r: 0, k: 0.012 * Math.sin(performance.now() / 420 + (seat === 'p1' ? 0 : 2)) };
      const [x, y] = pos,
        col = PLAYER_COLORS[seat];
      ctx.globalAlpha = alpha;
      const PT = window.tintedSprite && tintedSprite('paint4', col);
      if (PT) {
        const w = cellSize * 0.95,
          h = (w * PT.height) / PT.width;
        ctx.drawImage(PT, x - w / 2, y + cellSize * 0.34 - h / 2, w, h);
      } else {
        ctx.fillStyle = 'rgba(0,0,0,.28)';
        ctx.beginPath();
        ctx.ellipse(x, y + cellSize * 0.34, cellSize * 0.32, cellSize * 0.1, 0, 0, 7);
        ctx.fill();
      }

      let figurePicture = null;
      attempt(() => (figurePicture = snowballKidPicture(seat, mood || 'happy')));
      const figureBounds = figurePicture && window.figureBox ? figureBox(figurePicture) : null,
        iw = (cellSize * 1.45 * 200) / (figureBounds ? figureBounds[1] - figureBounds[0] : 200),
        top = figurePicture ? cellSize * 1.3 : cellSize * 0.92;
      if (!figureBounds || !figureBounds[0]) arcadeStandIn(ctx, x, y + cellSize * 0.36, cellSize * 1.35, col);
      else {
        const ih = (iw * figurePicture._h) / 200;
        ctx.save();
        ctx.translate(x + motion.x, y + cellSize * 0.36 + motion.y);
        ctx.rotate(motion.r);
        ctx.scale(1 + motion.k * 0.8, 1 - motion.k);
        ctx.drawImage(figurePicture, -iw / 2, (-figureBounds[1] * iw) / 200, iw, ih);
        ctx.restore();
      }
      if (mood === 'cry')
        splat(ctx, x + cellSize * 0.05, y - cellSize * 0.25, cellSize * 0.34, PLAYER_COLORS[other(seat)], 9);
      const hp = game.hp[seat] + (play && play.L.hit[seat] && performance.now() - play.t0 < 1100 ? 1 : 0),
        heartRadius = cellSize * 0.105,
        hy = Math.max(heartRadius * 1.6, y - top - heartRadius * 0.6);
      ctx.fillStyle = 'rgba(255,255,255,.94)';
      roundRectPath(
        ctx,
        x - heartRadius * 4.3,
        hy - heartRadius * 1.45,
        heartRadius * 8.6,
        heartRadius * 2.9,
        heartRadius * 1.45,
      );
      ctx.fill();
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = i < hp ? col : '#D5CFDA';
        heart(ctx, x + (i - 1) * heartRadius * 2.55, hy, heartRadius);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    if (play) {
      const lastShot = play.L,
        el = (performance.now() - play.t0) / 1000,
        e0 = Math.min(1, el / 0.5),
        eased = e0 * e0 * (3 - 2 * e0);
      const shot = p => {
        const ray = paintballRay(play.pre, lastShot.to[p], (p === 'p1' ? lastShot.a1 : lastShot.a2).dir),
          opponent = other(p),
          hh = ray.cells.findIndex(
            cell => cell[0] === lastShot.to[opponent][0] && cell[1] === lastShot.to[opponent][1],
          ),
          cell = this.cell(state, ...lastShot.to[p]),
          B = this.cell(state, ...(hh >= 0 ? lastShot.to[opponent] : ray.end)),
          distance = Math.hypot(B[0] - cell[0], B[1] - cell[1]) || 1;
        return { B, ux: (B[0] - cell[0]) / distance, uy: (B[1] - cell[1]) / distance };
      };
      for (const seat of ['p1', 'p2']) {
        const cell = this.cell(state, ...lastShot.from[seat]),
          b = this.cell(state, ...lastShot.to[seat]),
          dx = b[0] - cell[0],
          distance = Math.hypot(dx, b[1] - cell[1]),
          n = Math.max(1, Math.round(distance / cellSize)),
          motion = { x: 0, y: 0, r: 0, k: 0 };
        if (distance > 0.1 && el < 0.5) {
          const w = Math.abs(Math.sin(Math.PI * eased * n));
          motion.y = -cellSize * 0.17 * w;
          motion.k = 0.13 * (1 - w) * Math.min(1, el / 0.08) - 0.07 * w;
          motion.r =
            (dx > 0.1 ? 1 : dx < -0.1 ? -1 : 0) * 0.15 * Math.sin(Math.PI * eased) +
            0.05 * Math.sin(Math.PI * 2 * eased * n);
        } else if (distance > 0.1 && el < 0.8) {
          const q = el - 0.5;
          motion.k = 0.14 * Math.exp(-q * 14) * Math.cos(q * 34);
        }
        if (el > 0.44) {
          const z = shot(seat),
            q = el - 0.6,
            kb = q < 0 ? (-(q + 0.16) / 0.16) * 0.03 : -Math.exp(-q * 9) * 0.13 * Math.min(1, q / 0.02);
          motion.x += z.ux * cellSize * kb;
          motion.y += z.uy * cellSize * kb * 0.6;
          motion.r +=
            (q < 0 ? (0.05 * (q + 0.16)) / 0.16 : -Math.exp(-q * 8) * 0.13) *
            (z.ux > 0.2 ? 1 : z.ux < -0.2 ? -1 : 0) *
            (q < 0 ? -1 : 1);
          if (q >= 0) motion.k += Math.exp(-q * 10) * 0.09;
        }
        if (lastShot.hit[seat] && el > 1.05) {
          const z = shot(other(seat)),
            q = el - 1.05,
            g2 = Math.exp(-q * 4.5);
          motion.x += z.ux * cellSize * 0.2 * Math.min(1, q / 0.05) * g2;
          motion.y += z.uy * cellSize * 0.12 * Math.min(1, q / 0.05) * g2;
          motion.r += 0.2 * g2 * Math.cos(q * 17) * (z.ux < -0.2 ? -1 : 1) * Math.min(1, q / 0.04);
          motion.k += 0.1 * g2 * Math.cos(q * 24);
        }
        player(
          seat,
          [cell[0] + dx * eased, cell[1] + (b[1] - cell[1]) * eased],
          1,
          el > 1.1 && lastShot.hit[seat] ? 'cry' : 'happy',
          motion,
        );
      }
      if (el > 1.04 && el < 1.75) {
        const cheer = (el - 1.04) / 0.71,
          u = 1 - (1 - cheer) * (1 - cheer);
        for (const seat of ['p1', 'p2']) {
          const z = shot(seat),
            got = lastShot.hit[other(seat)],
            size = got ? 1.9 : 1,
            R = rng(Math.round(z.B[0] * 9), Math.round(z.B[1] * 9), 3);
          if (got && cheer < 0.5) {
            ctx.strokeStyle = '#fff';
            ctx.globalAlpha = 1 - cheer * 2;
            ctx.lineWidth = cellSize * 0.14 * (1 - cheer * 2);
            ctx.beginPath();
            ctx.arc(z.B[0], z.B[1] - cellSize * 0.2, cellSize * (0.3 + u * 1.1), 0, 7);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
          ctx.fillStyle = PLAYER_COLORS[seat];
          for (let i = 0; i < (got ? 26 : 10); i++) {
            const a = R() * 6.283,
              d = cellSize * (0.18 + R() * 0.55) * u * size,
              hh = Math.sin(Math.PI * cheer) * cellSize * (0.1 + R() * 0.3) * size;
            ctx.beginPath();
            ctx.arc(
              z.B[0] + Math.cos(a) * d,
              z.B[1] + Math.sin(a) * d * 0.6 - hh - (got ? cellSize * 0.2 : 0),
              cellSize * (0.035 + R() * 0.05) * size * (1 - cheer * 0.8),
              0,
              7,
            );
            ctx.fill();
          }
        }
      }
      if (el > 0.6) {
        const f = Math.min(1, (el - 0.6) / 0.45);
        for (const seat of ['p1', 'p2']) {
          const pre = play.pre,
            ray = paintballRay(pre, lastShot.to[seat], (seat === 'p1' ? lastShot.a1 : lastShot.a2).dir),
            opponent = other(seat),
            hh = ray.cells.findIndex(
              cell => cell[0] === lastShot.to[opponent][0] && cell[1] === lastShot.to[opponent][1],
            ),
            end = hh >= 0 ? lastShot.to[opponent] : ray.end,
            cell = this.cell(state, ...lastShot.to[seat]),
            target = this.cell(state, ...end);
          const bx = cell[0] + (target[0] - cell[0]) * f,
            by = cell[1] + (target[1] - cell[1]) * f;
          ctx.strokeStyle = PLAYER_COLORS[seat];
          ctx.globalAlpha = 0.8;
          ctx.lineWidth = cellSize * 0.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          {
            const tl = Math.min(1, Math.max(0, f - 0.35) + (Math.max(0, el - 1.05) / 0.11) * 0.35);
            if (tl < 1) {
              ctx.moveTo(cell[0] + (target[0] - cell[0]) * tl, cell[1] + (target[1] - cell[1]) * tl);
              ctx.lineTo(bx, by);
              ctx.stroke();
            }
          }
          ctx.globalAlpha = 1;
          const DT = window.tintedSprite && tintedSprite('paint5', PLAYER_COLORS[seat]);
          if (DT && f < 1) {
            const w = cellSize * 0.34,
              h = (w * DT.height) / DT.width;
            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate(Math.atan2(target[1] - cell[1], target[0] - cell[0]) - Math.PI / 2);
            ctx.drawImage(DT, -w / 2, -h * 0.62, w, h);
            ctx.restore();
          } else splat(ctx, bx, by, cellSize * 0.16, PLAYER_COLORS[seat], 5);
        }
        if (!play.sh) {
          play.sh = 1;
          playEffect('thwip');
        }
      }
      if (el > 1.1 && !play.done) {
        play.done = 1;
        for (const seat of ['p1', 'p2'])
          if (lastShot.hit[seat]) {
            const [x, y] = this.cell(state, ...lastShot.to[seat]);
            if (!state.open)
              popText(
                state,
                'Splat!',
                Math.max(22, Math.min(78, x)),
                Math.max(12, y - cellSize * 1.5),
                seat === me ? '#FF3B30' : '#fff',
                true,
              );
            playEffect('splash');
            hitFeel(seat === me ? 'heavy' : 'light');
          }
        if (!lastShot.hit.p1 && !lastShot.hit.p2)
          popText(state, 'Missed!', 50, geometry.oy + cellSize * PAINTBALL_FIELD.R * 0.5, '#fff', true);
        setTimeout(() => {
          if (state.play === play) state.play = null;
        }, 1100);
      }
      this.turf(ctx, state, game);
      ctx.restore();
      return;
    }
    const myPos = plan && plan.to ? plan.to : game.pos[me];
    player(other(me), this.cell(state, ...game.pos[other(me)]), 1);
    if (plan && plan.to) player(me, this.cell(state, ...game.pos[me]), 0.35);
    player(me, this.cell(state, ...myPos), 1);
    const dir = (plan && plan.dir) || (game['a' + me] && game['a' + me].dir),
      from = game['a' + me] ? game['a' + me].to : myPos;
    if (game['a' + me]) player(me, this.cell(state, ...from), 1);
    if (dir) {
      const ray = paintballRay(game, from, dir),
        cell = this.cell(state, ...from),
        b = this.cell(state, ...(ray.cells.length ? ray.cells[ray.cells.length - 1] : from));
      ctx.strokeStyle = PLAYER_COLORS[me];
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = cellSize * 0.1;
      ctx.lineCap = 'round';
      ctx.setLineDash([cellSize * 0.02, cellSize * 0.2]);
      ctx.beginPath();
      ctx.moveTo(cell[0], cell[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }
    this.turf(ctx, state, game);
    ctx.restore();
  };
  /* turf meter: how much of the ground each colour holds */
  paint.turf = function (ctx, state, game) {
    const geometry = this.geo(state),
      cnt = { 1: 0, 2: 0 },
      seen = {};
    for (const q of game.ink || []) {
      seen[q[0] + ',' + q[1]] = q[2];
    }
    for (const k in seen) cnt[seen[k]]++;
    const tot = PAINTBALL_FIELD.C * PAINTBALL_FIELD.R,
      a = cnt[1] / tot,
      b = cnt[2] / tot;
    if (!a && !b) return;
    const barHeight = geometry.cs * 0.2,
      w = geometry.cs * 5.4,
      x = 50 - w / 2,
      y = geometry.oy + geometry.cs * PAINTBALL_FIELD.R + geometry.cs * (FOOT / 2) - barHeight / 2 - 0.2,
      meters = me === 'p1' ? [a, PLAYER_COLORS.p1, b, PLAYER_COLORS.p2] : [b, PLAYER_COLORS.p2, a, PLAYER_COLORS.p1];
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    roundRectPath(ctx, x - 0.6, y - 0.6, w + 1.2, barHeight + 1.2, barHeight / 2 + 0.6);
    ctx.fill();
    roundRectPath(ctx, x, y, w, barHeight, barHeight / 2);
    ctx.clip();
    ctx.fillStyle = '#E9E1EE';
    ctx.fillRect(x, y, w, barHeight);
    ctx.fillStyle = meters[1];
    ctx.fillRect(x, y, w * meters[0], barHeight);
    ctx.fillStyle = meters[3];
    ctx.fillRect(x + w - w * meters[2], y, w * meters[2], barHeight);
    ctx.restore();
  };
})();

/* the last shots fly and land before the result card comes up */
holdResultCard('paint', game => {
  const state = turnCanvas.S,
    play = state && state.play;
  return !!play && turnCanvas.id === game.id && performance.now() - play.t0 < 4000;
});

RULES['paint'] = [
  'Last one standing',
  'Each round, tap where to move (up to 2 squares), then tap a square to aim, then Fire.',
  'You both plan in secret. Then you both move and both shoot at once.',
  "Bunkers block paint. Three hits and you're out.",
];
