/* modes */
function sfMenu(g) {
  const S = SnowballState;
  if (!S) return;
  if (S.unsub) {
    attempt(() => S.unsub());
    S.unsub = null;
  }
  if (S.myDoc) {
    attempt(() => S.myDoc.set({ gone: 1, lost: S.myLost, at: now() }));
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
  const S = SnowballState;
  if (!S) return;
  S.mode = 'solo';
  S.score = 0;
  S.power = null;
  sfLevel(1);
}
function sfLevel(n) {
  const S = SnowballState;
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
  const S = SnowballState;
  if (!S || !store.db || practice) return sfSolo(g);
  S.mode = 'live';
  S.myLost = (LiveScore.read(g.id) || { taken: 0 }).taken;
  S.oppLost = 0;
  S.opp = { here: false, t: 0, ready: false, seen: {}, lost: 0 };
  S.th = [];
  sfRound();
  S.phase = 'lobby';
  S.myDoc = LiveLink.doc(store.db.doc(sfLivePath(g.id, me)));
  attempt(
    () =>
      (S.unsub = store.db.doc(sfLivePath(g.id, other(me))).onSnapshot(
        s => {
          const d = s.exists ? s.data() : null;
          if (d && SnowballState === S) sfOnOpp(d);
        },
        () => {},
      )),
  );
  sfSend(true);
  if (g.status === 'active' && !(g.bb && g.bb.in && g.bb.in[me])) upd(g, { bb: { in: { [me]: 1 } } });
  S.ui = null;
  sfUI();
}
function sfRound() {
  const S = SnowballState;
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
  const S = SnowballState;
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
      at: now(),
    })
    .catch(() => {});
}
function sfOnOpp(d) {
  const S = SnowballState,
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
  // they came back in the middle of a round: it starts again for both
  if (d.ph === 'lobby' && S.phase === 'play') sfRound();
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
  const S = SnowballState;
  S.phase = 'rend';
  S.rendAt = performance.now() + 2800;
  S.rendWin = iWon;
  S.ui = null;
  sfUI();
  if (iWon) {
    hitFeel('light');
  }
}
/* the game clock */
function sfStep(dt, T) {
  const S = SnowballState,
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
        else LiveScore.settle(S, g, { status: 'done', winner: me, bb: { score: sc } });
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
      // the other phone's kids glide toward where they were last heard
      const dx = K.tx - K.x,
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

        sfBest.set(S.level);
        S.prevBestScore = +(Saved.get('gn-snow-bestscore') || 0);
        if ((S.score || 0) > S.prevBestScore) Saved.set('gn-snow-bestscore', String(S.score || 0));
        S.ui = null;
        sfUI();
      } else if (themOut) {
        S.phase = 'won';
        S.nextAt = T + 1600;
        sfBest.set(S.level + 1);
      }
    } else if (S.mode === 'live' && mineOut) {
      S.myLost++;
      LiveScore.keep(g.id, { taken: S.myLost });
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
  const S = SnowballState,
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
