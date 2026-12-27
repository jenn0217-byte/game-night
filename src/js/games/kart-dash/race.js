/* Kart Dash: the race itself */
arcDefine('kart', {
  title: 'Kart Dash',
  blurb: 'Three laps against 7 karts. Boxes, coins, drift boosts.',
  c1: '#F77F00',
  c2: '#D62828',
  how: 'Hold your phone sideways and turn it like a steering wheel. Hold DRIFT in a turn, then let go for a boost. Drive through ? boxes and tap ITEM to use what you got. Swipe down on ITEM to throw back.',
  rules: [
    'Finish 3 laps as high up the field as you can',
    'Rocket start: press and hold when the countdown shows 2, then let go on GO (or keep holding).',
    'Steer: turn the phone like a wheel. Straight ahead is how you hold it during the countdown; tap the small wheel to set it again. No motion? Touch the race and slide left or right. Turns push you to the outside, so steer into them.',
    'Drift: hold DRIFT while you turn to hop and slide. Keep turning in: blue, then orange, then pink sparks. Let go for a mini-turbo. Steering tight into the turn charges faster.',
    "Items: Banana (drops behind, swipe up throws it ahead), Green Shell (goes straight and bounces off walls), Red Shell (chases the kart ahead), Mushroom and Triple Mushroom (boosts that ignore grass), Star (can't be hurt, knocks karts away), Lightning (spins and shrinks every rival). Tap to use; swipe up to throw forward, down to throw back.",
    'A banana or shell you are holding trails behind your kart and blocks a shell. Coins add top speed (up to 10); getting hit drops 3.',
  ],
  icon: arcIco(
    '#F77F00',
    '<path d="M2 34L15 8h8l13 26z" fill="#555"/><path d="M19 10v24" stroke="#fff" stroke-width="1" stroke-dasharray="2 2"/><rect x="13" y="22" width="12" height="9" rx="3" fill="#FF2D87"/><circle cx="19" cy="20" r="3" fill="#FFD60A"/>',
  ),
  init(S) {
    const r = S.rnd;
    S.T = 300;
    sprites();
    try {
      KartExtras.env({
        KX,
        SPR,
        KA,
        SEG,
        VW,
        myName: () => {
          try {
            return nameOf(me);
          } catch (_) {
            return 'YOU';
          }
        },
        myCol: () => PCOL[me] || '#FF2D87',
      });
      KartExtras.install();
      try {
        KartTrackKit.install(SPR);
      } catch (e) {
        console.warn('ktrk', e);
      }
      KartExtras.pre(S);
    } catch (e) {
      console.warn('k18', e);
    }
    try {
      KartTeams.env({
        store,
        me,
        pop,
        ars: () => ARS,
        myName: () => {
          try {
            return nameOf(me);
          } catch (_) {
            return '';
          }
        },
      });
    } catch (e) {
      console.warn('k19', e);
    }
    try {
      KartModes.env({ PZ, SEG, KA, pop, ars: () => ARS });
      KartModes.pre(S);
    } catch (e) {
      console.warn('k17', e);
    }
    try {
      KartTracks.env({ KX, SPR, ART, FOG, FC, KA, ars: () => ARS });
      KartTracks.pre(S);
    } catch (e) {
      console.warn('k16', e);
    }
    const segs = build(r),
      N = segs.length;
    const tc = segs.reduce((a, s) => a + s.curve, 0) || 1,
      hk = (2 * Math.PI) / tc;
    let hd = 0,
      mx = 0,
      my = 0;
    const map = [];
    for (const s of segs) {
      hd += s.curve * hk;
      mx += Math.sin(hd);
      my -= Math.cos(hd);
      map.push([mx, my]);
    }
    let x0 = 1e9,
      x1 = -1e9,
      y0 = 1e9,
      y1 = -1e9;
    for (const [a, b] of map) {
      x0 = Math.min(x0, a);
      x1 = Math.max(x1, a);
      y0 = Math.min(y0, b);
      y1 = Math.max(y1, b);
    }
    const G = (S.G = { segs, N, LEN: N * SEG, map, mb: [x0, x1, y0, y1], t: 0, pops: [], haz: [], shells: [] });
    G.me = {
      z: 0,
      x: 0,
      v: 0,
      steer: 0,
      hold: 0,
      drift: null,
      boost: 0,
      spin: 0,
      spinA: 0,
      inv: 0,
      item: null,
      roul: 0,
      coins: 0,
      got: new Set(),
      crashCD: 0,
      lean: 0,
      hop: 0,
      shake: 0,
      bg: 0,
      wraps: 0,
      tot: 0,
    };
    const TOPS = KX.tops(r);
    G.cpu = RIVALS.map(([col, hair], i) => ({
      nid: i,
      name: ['Pip', 'Zee', 'Bo', 'Kit', 'Rue', 'Mo', 'Vi'][i],
      col,
      hair,
      z:
        PZ +
        SEG *
          (window.Kart3D && Kart3D.K.pack
            ? window.Kart3D.K.pack2
              ? 0.6 + (6 - i) * 0.5
              : 1.2 + (6 - i) * 1.15
            : 3 + (6 - i) * 2),
      x: [-0.5, 0.5][i % 2] * (1 - 0.1 * (i % 3)),
      v: 0,
      top: window.Kart3D && Kart3D.K.pack ? 1 + (TOPS[i] - 1) * (Kart3D.K.pack4 ? 0.85 : 0.6) : TOPS[i],
      rk: TOPS[i] >= 1.12 && r() < 0.7,
      spin: 0,
      spinA: 0,
      wob: r() * 6,
      wraps: 0,
      lean: 0,
    }));
    G.place = 8;
    G.cd = 3;
    G.goT = 0;
    G.laps = 3;
    G.lap = -1;
    G.rt = 0;
    G.flash = 0;
    try {
      KartLive.env({ KM, spinOut, PZ, SEG, MAX, pop, KA, PCOL, store, me, other, nameOf, ars: () => ARS });
      KartLive.init(S, G);
    } catch (e) {
      console.warn('k15', e);
    }
    try {
      KartModes.init(S, G);
    } catch (e) {
      console.warn('k17', e);
    }
    try {
      KartExtras.init(S, G);
    } catch (e) {
      console.warn('k18', e);
    }
    try {
      KartTeams.init(S, G);
      KartTeams.tt(S, G);
    } catch (e) {
      console.warn('k19', e);
    }
    const h = document.getElementById('archud');
    if (h) h.style.visibility = 'hidden';
  },
  hud: S => `${Math.max(0, Math.ceil(S.T - S.t))}s`,
  down(S, p) {
    const G = S.G;
    if (!G) return;
    if (G.fin) {
      if (G.fin.t > 1.2) {
        if (window.KartModes && S.gp && KartModes.next(S)) return;
        G.fin.t = Math.max(G.fin.t, 5.9);
        S.over = true;
        KA.sfx('tap');
      }
      return;
    }
    const px = (p.x * VW) / 100,
      py = (p.y / S.H) * (S.VH || 960);
    if (
      (window.KartExtras && KartExtras.skip(S)) ||
      KartArt.hit(S, px, py) ||
      (window.KartTracks && KartTracks.hit(S, px, py)) ||
      (window.KartModes && KartModes.hit(S, px, py)) ||
      (window.KartExtras && KartExtras.hit(S, px, py))
    )
      return;
    if (Math.hypot(px - 62, py - 128) < 58) {
      this.use(S);
      return;
    }
    S.dr = { x0: p.x, lx: p.x, y0: p.y, ly: p.y, tx: G.me.x, t0: performance.now(), mv: 0 };
  },
  move(S, p) {
    const D = S.dr;
    if (!D) return;
    D.mv = Math.max(D.mv, Math.abs(p.x - D.x0));
    D.tx = clamp(D.tx + (p.x - D.lx) / 20, -0.95, 0.95);
    D.lx = p.x;
    D.ly = p.y;
  },
  up(S) {
    const D = S.dr;
    S.dr = null;
    if (!D || !S.G) return;
    if (S.G.cd > 0) {
      if (S.G.cd < 0.3 && S.G.h0 != null && S.G.h0 <= 2.1 && S.G.h0 >= 1.05) S.G.rk = 1;
      return;
    }
    const dy = D.ly - D.y0,
      q = performance.now() - D.t0;
    if (Math.abs(dy) > S.H * 0.06 && D.mv < 9 && q < 450) this.use(S, dy < 0 ? 1 : -1);
    else if (D.mv < 3 && q < 300) this.use(S);
  },
  use(S, dir) {
    const G = S.G,
      d = G.me;
    if (window.KartTrackKit && KartTrackKit.stop(G, d)) return;
    if (!d.item || d.roul > 0) return;
    let it = d.item;
    if (it === 'mush3' || it === 'mush2') {
      d.item = it === 'mush3' ? 'mush2' : 'mush';
      it = 'mush';
    } else {
      d.item = null;
      if (d.q2) {
        d.q2 = 0;
        d.roul = 1.1;
      }
    }
    if (it === 'mush') {
      d.boost = Math.max(d.boost, 1.15);
      d.mush = 1.15;
      KA.sfx('boost', { tier: 2 });
      KV(15);
      G.itT = G.t;
    }
    if (it === 'star') {
      d.inv = 7.5;
      pop(G, 'STAR POWER!', '#FFD24A');
      KA.sfx('star');
      KX.react('cheer', 1.2);
    }
    if (it === 'banana') {
      KM.throwBanana(G, d, dir === 1 ? 1 : -1);
      KA.sfx('banana');
    }
    if (it === 'shell' || it === 'red') {
      KM.throwShell(G, d, it, dir === -1 ? -1 : 1);
      KA.sfx('shell');
    }
    if (!KartItems.E) KartItems.env({ PZ, SEG, pop, KA, KV, KX });
    if (G.kl) KartLive.used(S, G, d, it, dir);
    if (KartItems.use(S, G, d, it)) return;
    if (it === 'bolt') {
      for (const C of G.cpu) {
        C.spin = Math.max(C.spin, 0.6 + S.rnd() * 0.3);
        C.v *= 0.6;
        C.shr = 4.5;
      }
      d.shake = 0.4;
      G.flash = 0.45;
      pop(G, 'LIGHTNING!', '#FFE94A');
      KA.sfx('bolt');
      KV(50);
    }
  },
  step(S, dt) {
    const G = S.G;
    if (!G) return;
    if (G.kl) KartLive.step(S, G, dt);
    if (window.KartExtras) KartExtras.step(S, G, dt);
    if (G.tt) KartModes.step(S, G, dt);
    if (window.KartTeams) KartTeams.step(S, G, dt);
    if (typeof ARS !== 'undefined' && ARS && ARS.quitAsk) return;
    if (S.t >= S.T) {
      S.over = true;
      return;
    }
    G.t += dt;
    const d = G.me,
      L2 = G.LEN;
    if (G.intro > 0) {
      G.intro = Math.max(0, G.intro - dt);
      return;
    }
    if (G.cd > 0) {
      const c0 = G.cd;
      G.cd -= dt;
      if (S.dr) {
        if (G.h0 == null) G.h0 = c0;
      } else if (!G.rk) G.h0 = null;
      if (!G.b3 && c0 < 2.95) {
        G.b3 = 1;
        KA.sfx('beep');
      }
      if (Math.ceil(c0) !== Math.ceil(G.cd) && G.cd > 0) KA.sfx('beep');
      if (G.cd <= 0) {
        G.goT = 0.9;
        KA.sfx('go');
        KA.music(1);
        try {
          KA.mus.bpm = KartTracks.bpm();
        } catch (e) {
          report(e);
        }
        if (G.rk || (S.dr && G.h0 != null && G.h0 <= 2.1 && G.h0 >= 1.05)) {
          d.boost = 1.6;
          d.v = MAX * 0.5;
          pop(G, 'ROCKET START!', '#FFAE3D', 60);
          KA.sfx('boost', { tier: 3 });
          KV(30);
          KX.react('cheer', 1.2);
        } else if (S.dr && G.h0 != null && G.h0 > 2.1) {
          d.spin = 0.7;
          pop(G, 'TOO EARLY!', '#FF6B8A', 56);
          KA.sfx('spin');
          KX.react('shocked', 1);
        }
      }
      return;
    }
    G.goT = Math.max(0, G.goT - dt);
    if (G.hs > 0) {
      G.hs -= dt;
      return;
    }
    if (G.fin) {
      G.fin.t += dt;
      d.v = Math.max(0, d.v - MAX * 0.5 * dt);
      d.z += d.v * dt;
      if (d.z >= L2) d.z -= L2;
      d.steer *= 0.9;
      if (G.fin.t > 6) {
        if (!(window.KartModes && KartModes.next(S))) S.over = true;
      }
      return;
    }
    G.rt += dt;
    const seg = findSeg(G, d.z + PZ),
      pct = d.v / MAX,
      dx = dt * 2 * pct;
    const stk = KT.steer(S, KM.stick(S)),
      asst = 0,
      edge = 0;
    /* no hidden steering for the player */ d.stk = stk;
    {
      const want = clamp(stk + asst + edge, -1.25, 1.25);
      d.steer += (want - d.steer) * Math.min(1, dt * (window.KartExtras ? KartExtras.grip(G, d, seg) : 11));
    }
    let st = d.steer;
    if (d.spin > 0) {
      d.spin -= dt;
      d.spinA += dt * 14;
      st = 0;
      if (d.spin <= 0) d.spinA = 0;
    }
    const off = Math.abs(d.x) > 1.02;
    if (!d.drift) {
      if (
        (KT.dm() ? KT.db() : S.dr || KT.held) &&
        Math.abs(stk) > (KT.dm() ? 0.25 : 0.7) &&
        pct > 0.5 &&
        d.spin <= 0 &&
        !off
      ) {
        d.hold += dt;
        if (d.hold > 0.12) {
          d.drift = { dir: Math.sign(stk), t: 0 };
          d.hop = d.hop0 = 0.24;
          KA.sfx('hop');
          KV(8);
        }
      } else d.hold = 0;
    } else {
      const ot = d.drift.t,
        inw = stk * d.drift.dir;
      d.drift.t += dt * (inw > 0.45 ? 1.6 : 0.65) * KartArt.w().dr;
      for (const th of [0.8, 1.5, 2.4])
        if (ot < th && d.drift.t >= th) {
          KA.sfx('tier', { tier: [0.8, 1.5, 2.4].indexOf(th) + 1 });
          KV(8);
        }
      st = d.drift.dir * (0.5 + 0.62 * clamp(inw, -1, 1)) + asst * 0.6;
      const end = !(KT.dm() ? KT.db() : S.dr || KT.held) || off || pct < 0.35 || d.spin > 0;
      if (end) {
        const t = d.drift.t,
          tier = t >= 2.4 ? 3 : t >= 1.5 ? 2 : t >= 0.8 ? 1 : 0;
        if (tier && !off && d.spin <= 0) {
          d.boost = Math.max(d.boost, [0, 0.6, 1.05, 1.55][tier]);
          if (tier >= 3) pop(G, 'ULTRA BOOST!', '#FF5FB8', 46);
          KA.sfx('boost', { tier });
          KV(15);
          if (tier >= 2) KX.react('cheer', 0.9);
        }
        d.drift = null;
        d.hold = 0;
      }
    }
    if (d.hop > 0) {
      d.hop = Math.max(0, d.hop - dt);
      if (d.hop <= 0 && d.hopBig) {
        d.hopBig = 0;
        d.sq = 0.32;
        KA.sfx('land');
        KV(18);
      }
    }
    d.x += st * dx * 1.05;
    d.x -= dx * pct * seg.curve * KM.CF;
    d.lean = lerp(d.lean, d.drift ? d.drift.dir * 1.25 + st * 0.2 : st, Math.min(1, dt * 8));
    let top =
      MAX *
      KartArt.w().m *
      (window.KartExtras ? KartExtras.wm() : 1) *
      (1 + d.coins * 0.01 + (d.inv > 0 ? 0.14 : 0) + (G.place >= 5 ? 0.012 * (G.place - 4) : 0));
    if (off && d.inv <= 0 && !(d.mush > 0))
      top = MAX * (d.boost > 0 ? 0.8 : 0.62 * KartArt.w().off * (window.KartExtras ? KartExtras.wo() : 1));
    if (window.KartExtras) top = KartExtras.top(G, d, seg, top, off, MAX);
    if (d.boost > 0) {
      d.boost -= dt;
      top = Math.max(top, MAX * 1.32);
      d.v = Math.min(top, d.v + MAX * 1.6 * dt);
    }
    if (d.inv > 0) d.inv -= dt;
    if (d.mush > 0) d.mush -= dt;
    if (KartArt.brake(S)) d.v = Math.max(0, d.v - MAX * 1.1 * dt);
    else if (d.v < top)
      d.v = KartArt.gas(S)
        ? Math.min(top, d.v + ACC * KartArt.w().a * dt * (1 - pct * 0.35))
        : Math.max(0, d.v - MAX * 0.22 * dt);
    else d.v = Math.max(top, d.v - (off ? MAX * 1.2 : MAX * 0.5) * dt);
    const zOld = d.z;
    d.z += d.v * dt;
    if (d.z >= L2) {
      d.z -= L2;
      d.wraps++;
    }
    d.x = clamp(d.x, -1.3, 1.3);
    d.tot = d.wraps * L2 + d.z;
    S.score = Math.min(900, Math.round((d.tot / SEG) * 0.25));
    {
      const kz = (d.z + PZ) % L2,
        k0 = (zOld + PZ) % L2;
      if (k0 < LINE * SEG && kz >= LINE * SEG) {
        G.lap++;
        if (G.lap >= G.laps) {
          G.fin = { t: 0, place: G.place, time: G.rt };
          S.score = (9 - G.place) * 1000 + Math.max(0, Math.round((100 - G.rt) * 10));
          pop(G, 'FINISH!', '#FFD24A', 72);
          KA.sfx('whistle');
          KA.music(0);
          KV([20, 40, 60]);
          G.inc = null;
          d.drift = null;
        } else if (G.lap === G.laps - 1) {
          pop(G, 'FINAL LAP!', '#FF5FB8', 64);
          KA.sfx('final');
          KA.mus.bpm = (window.KartTracks ? KartTracks.bpm() : 138) + 18;
        } else if (G.lap > 0) {
          pop(G, 'LAP ' + (G.lap + 1), '#fff', 60);
          KA.sfx('lap');
        }
      }
    }
    const ps = findSeg(G, d.z + PZ);
    if (d.crashCD > 0) d.crashCD -= dt;
    for (const sp of ps.sp)
      if (sp.solid && d.crashCD <= 0 && Math.abs(sp.x - d.x) < sp.w * 0.3 + 0.1 && Math.abs(d.x) > 1) {
        d.crashCD = 0.7;
        d.shake = 0.45;
        if (d.inv > 0) {
          pop(G, 'SMASH!', '#FFB070', 48);
          KA.sfx('hit');
        } else {
          d.v = MAX * 0.16;
          d.drift = null;
          d.x += sp.x > d.x ? -0.15 : 0.15;
          KA.sfx('bonk');
          KV(40);
          G.hs = 0.07;
          KX.react('shocked', 1);
          pop(G, 'BONK!', '#FF6B8A', 52);
        }
      }
    if (ps.pad !== undefined && Math.abs(ps.pad - d.x) < 0.22 && d.spin <= 0 && G.t - (d.padT || 0) > 0.4) {
      d.padT = G.t;
      if (d.boost < 0.8) {
        d.boost = 0.8;
        KA.sfx('boost', { tier: 1 });
        KV(12);
      }
    }
    if (ps.ramp && d.spin <= 0 && G.t - (d.rampT || 0) > 1.2 && pct > 0.4) {
      d.rampT = G.t;
      d.hop = d.hop0 = 0.55;
      d.hopBig = 1;
      d.boost = Math.max(d.boost, 0.9);
      KA.sfx('jump');
      KV(15);
    }
    if (ps.boxes)
      for (const b of ps.boxes)
        if (G.t > b.gone && Math.abs(b.x - d.x) < 0.2) {
          b.gone = G.t + 2.2;
          KX.burst(
            G,
            VW / 2 + (b.x - d.x) * 120,
            (G.myY || 600) - 70,
            14,
            ['#FF5FB8', '#FFD24A', '#4FB8FF', '#3DD68C', '#fff'],
            420,
            0.6,
          );
          KA.sfx('box');
          KV(12);
          if (!d.item && d.roul <= 0) {
            d.roul = 1.1;
          } else if (d.item && !d.q2) {
            d.q2 = 1;
          }
        }
    if (ps.coins)
      for (const cn of ps.coins)
        if (!d.got.has(cn.id) && Math.abs(cn.x - d.x) < 0.2) {
          d.got.add(cn.id);
          if (d.coins < 10) d.coins++;
          G.cbT = G.t;
          KA.sfx('coin');
          KX.burst(G, VW / 2, (G.myY || 600) - 60, 6, ['#FFE36B', '#FFF7C2'], 260, 0.45, 300);
        }
    if (d.z < zOld) d.got.clear();
    if (d.roul > 0) {
      const r0 = d.roul;
      d.roul -= dt;
      if (d.roul > 0 && Math.floor(r0 * 13) !== Math.floor(d.roul * 13)) KA.sfx('roul');
      if (d.roul <= 0) {
        const IW = KartItems.odds(G.place);
        let q = S.rnd() * 100;
        d.item = 'mush';
        for (const [k, w] of IW) {
          q -= w;
          if (q <= 0) {
            d.item = k;
            break;
          }
        }
        KA.sfx('item');
        KV(12);
        G.itT = G.t;
      }
    }
    KartItems.tick(G, d, dt);
    d.shake = Math.max(0, d.shake - dt);
    d.bg += seg.curve * pct * dt * 16;
    let ahead = 0;
    G.slipN = 0;
    for (const C of G.cpu) {
      if (C.gh) continue;
      const cs = findSeg(G, C.z);
      if (C.spin > 0) {
        C.spin -= dt;
        C.spinA += dt * 14;
        C.v *= 0.96;
      } else C.spinA = 0;
      const gap = (d.tot + PZ - (C.wraps * L2 + C.z)) / L2,
        rub = KX.rub(gap, G);
      if (C.bt == null) {
        C.bt = 4 + S.rnd() * 8;
        C.bo = C.rk ? 1.3 : 0;
      }
      C.bt -= dt;
      if (C.bo > 0) C.bo -= dt;
      if (C.bt <= 0) {
        C.bt = 6 + S.rnd() * 7;
        C.bo = 1;
      }
      C.v +=
        (MAX *
          (C.shr > 0 ? 0.72 : 1) *
          (window.KartExtras ? KartExtras.cpuF(cs, C) : 1) *
          (C.top + rub + (C.bo > 0 ? 0.2 : 0)) *
          (0.96 + 0.04 * Math.sin(G.t * 0.7 + C.wob)) -
          C.v) *
        Math.min(1, dt * (C.v < MAX * 0.7 ? 1.1 : 0.8));
      if (
        window.Kart3D &&
        Kart3D.K.pack2 &&
        window.kartWordsHidden &&
        kartWordsHidden() &&
        G.me &&
        G.t < (Kart3D.K.pack4 ? 4 : 9)
      )
        C.v = Math.min(C.v, G.me.v * 1.04 + MAX * 0.03);
      C.z += C.v * dt;
      if (C.z >= L2) {
        C.z -= L2;
        C.wraps++;
      }
      let want = clamp(-cs.curve * 0.08, -0.6, 0.6) + Math.sin(G.t * 0.4 + C.wob) * 0.35;
      for (const h of G.haz) {
        let q2 = h.z - C.z;
        if (q2 < -L2 / 2) q2 += L2;
        if (q2 > 0 && q2 < SEG * 9 && Math.abs(h.x - C.x) < 0.38) {
          want = clamp(h.x + (C.x < h.x ? -0.55 : 0.55), -0.9, 0.9);
          break;
        }
      }
      C.x += (want - C.x) * dt * 1.6;
      C.lean = lerp(C.lean, clamp((want - C.x) * 3, -1, 1), dt * 4);
      const ct = C.wraps * L2 + C.z,
        q = ct - (d.tot + PZ);
      if (q > SEG && q < SEG * 7 && Math.abs(C.x - d.x) < 0.2) G.slipN = 1;
      if (C.it == null) C.it = 6 + S.rnd() * 10;
      if (!C.rem) C.it -= dt;
      if (C.it <= 0) {
        C.it = 9 + S.rnd() * 9;
        if (q > SEG * 4 && q < SEG * 40 && C.spin <= 0 && G.haz.length < 5)
          G.haz.push({ z: C.z - SEG, x: C.x, t0: G.t - 2 });
      }
      if (!C.gh && Math.abs(q) < SEG * 0.7 && Math.abs(C.x - d.x) < 0.3) {
        if (d.inv > 0 || C.shr > 0) {
          if (C.spin <= 0) {
            C.spin = 0.95;
            C.v *= 0.3;
            pop(G, d.inv > 0 ? 'POW!' : 'SQUISH!', '#FFD24A', 48);
            KA.sfx('hit');
          }
        } else {
          const push = d.x < C.x ? -1 : 1;
          d.x += push * 0.04 * KartArt.w().p;
          C.x -= (push * 0.04) / KartArt.w().p;
          if (q > 0) d.v = Math.min(d.v, C.v * 0.92);
          if (G.t - (G.bumpT || 0) > 0.5) {
            G.bumpT = G.t;
            KA.sfx('bump');
            KV(10);
            d.shake = Math.max(d.shake, 0.12);
          }
        }
      }
      for (let i = G.haz.length - 1; i >= 0; i--) {
        const h = G.haz[i];
        if (!(h.fly > 0) && Math.abs(C.z - h.z) < SEG * 0.6 && Math.abs(C.x - h.x) < 0.24) {
          C.spin = 0.95;
          C.v *= 0.35;
          G.haz.splice(i, 1);
        }
      }
      if (ct > d.tot + PZ) ahead++;
    }
    G.place = ahead + 1;
    if (window.kartWordsHidden && kartWordsHidden() && window.Kart3D && Kart3D.K.bump2) {
      const KB = Kart3D.K,
        cs2 = G.cpu.filter(C => !C.gh && !C.hide),
        TH = KB.bumpW || 0.3,
        ZQ = SEG * (KB.bumpZ || 0.8),
        cl2 = v => Math.max(-1.05, Math.min(1.05, v));
      for (let i = 0; i < cs2.length; i++) {
        const A = cs2[i],
          ta = A.wraps * L2 + A.z;
        for (let j = i + 1; j < cs2.length; j++) {
          const B = cs2[j],
            dz = ta - (B.wraps * L2 + B.z);
          if (Math.abs(dz) > ZQ) continue;
          const dx = A.x - B.x;
          if (Math.abs(dx) >= TH) continue;
          const o = TH - Math.abs(dx),
            sg = dx >= 0 ? 1 : -1,
            fa = A.rem ? 0 : B.rem ? 1 : 0.5;
          A.x = cl2(A.x + sg * o * fa);
          B.x = cl2(B.x - sg * o * (1 - fa));
          if (dz > 0) {
            if (!B.rem) B.v = Math.min(B.v, A.v * 0.985);
          } else if (!A.rem) A.v = Math.min(A.v, B.v * 0.985);
          A.bumpT = B.bumpT = G.t;
        }
      }
      for (const C of cs2) {
        const q = C.wraps * L2 + C.z - (d.tot + PZ);
        if (Math.abs(q) > ZQ) continue;
        const dx = d.x - C.x;
        if (Math.abs(dx) >= TH) continue;
        const o = TH - Math.abs(dx),
          sg = dx >= 0 ? 1 : -1,
          fm = C.rem ? 1 : 0.4;
        d.x += sg * o * fm;
        if (!C.rem) C.x = cl2(C.x - sg * o * (1 - fm));
        C.bumpT = d.bumpT = G.t;
      }
    }
    G.shT = (G.shT == null ? 16 : G.shT) - dt;
    if (G.shT <= 0 && !G.inc) {
      G.shT = 17 + S.rnd() * 10;
      if (G.place <= 2 && d.spin <= 0 && !G.fin) G.inc = { t: 1.9 };
    }
    if (G.inc) {
      const i0 = G.inc.t;
      G.inc.t -= dt;
      if (Math.floor(i0 * 5) !== Math.floor(G.inc.t * 5)) {
        gnFx('tick', { vol: 0.3, pitch: 1.6 });
      }
      if (G.inc.t <= 0) {
        G.inc = null;
        if (d.inv > 0) {
          pop(G, 'NO EFFECT!', '#FFD24A', 46);
        } else if (d.item && d.roul <= 0 && KM.trail(d.item)) {
          d.item = null;
          if (d.q2) {
            d.q2 = 0;
            d.roul = 1.1;
          }
          pop(G, 'BLOCKED!', '#7CFF8A', 52);
          gnFx('clack');
        } else spinOut(G, d, 'RED SHELL!', 1);
      }
    }
    d.slip = G.slipN && d.boost <= 0 && d.spin <= 0 ? (d.slip || 0) + dt : 0;
    if (d.slip > 1.2) {
      d.slip = 0;
      d.boost = Math.max(d.boost, 0.75);
      KA.sfx('boost', { tier: 1 });
    }
    for (let i = G.haz.length - 1; i >= 0; i--) {
      const h = G.haz[i],
        q = d.z + PZ - h.z;
      if (Math.abs(q) < SEG * 0.6 && Math.abs(d.x - h.x) < 0.24 && !(h.fly > 0) && G.t - h.t0 > 0.5) {
        spinOut(G, d, 'BANANA!', 1);
        G.haz.splice(i, 1);
      }
    }
    KM.tick(S, G, d, dt);
  },
  draw(c, S, t) {
    treeProps();
    const G = S.G;
    if (!G) return;
    try {
      this.__d(c, S, t);
    } finally {
      if (G.intro > 0 && window.Kart3D && Kart3D.on) {
        try {
          KT.tick();
        } catch (e) {
          report(e);
        }
      }
      if (!(G.intro > 0)) {
        try {
          KT.draw(c, S);
        } catch (e) {
          report(e);
        }
        try {
          KartArt.draw(c, S, VW, FONT);
        } catch (e) {
          report(e);
        }
        try {
          KartLive.draw(c, S, VW, FONT);
        } catch (e) {
          report(e);
        }
        try {
          KartTracks.draw(c, S, VW, FONT);
        } catch (e) {
          report(e);
        }
        try {
          KartModes.draw(c, S, VW, FONT);
        } catch (e) {
          report(e);
        }
        try {
          KartTeams.draw(c, S, VW, FONT);
        } catch (e) {
          report(e);
        }
      }
      try {
        KartExtras.draw(c, S, VW, FONT);
      } catch (e) {
        report(e);
      }
    }
  },
  __d(c, S, t) {
    const G = S.G;
    {
      const hd = document.getElementById('archud');
      if (hd && hd.style.visibility !== 'hidden') hd.style.visibility = 'hidden';
    }
    const cv = c.canvas,
      Z = cv.width / VW,
      VH = cv.height / Z,
      HY = Math.round(VH * 0.4);
    S.VH = VH;
    t = t / 1000;
    const dt = Math.min(0.05, Math.max(0, t - (G.lt || t)));
    G.lt = t;
    c.setTransform(Z, 0, 0, Z, 0, 0);
    const d = G.me,
      segs = G.segs,
      N = G.N;
    G.ldt = dt;
    KX.frame(S, G, d, dt);
    if (!ART.sky || ART.h !== HY || (window.KartPictures && ART.sky.k3d !== KartPictures.cur())) {
      const P_ = pano(HY);
      ART.sky = window.KartTracks && !P_.k3d ? KartTracks.sky(P_, HY) : P_;
      ART.h = HY;
    }
    const FZ = window.KartExtras ? KartExtras.fz(G) : 0,
      FH = window.KartExtras ? KartExtras.fh(G) : 0,
      CZ = (((d.z + FZ) % G.LEN) + G.LEN) % G.LEN,
      base = findSeg(G, CZ),
      bp = (CZ % SEG) / SEG,
      ps = findSeg(G, d.z + PZ),
      pp = ((d.z + PZ) % SEG) / SEG,
      py = lerp(ps.p1.w.y, ps.p2.w.y, pp);
    if (!(window.Kart3D && Kart3D.on && Kart3D.draw(c, S, __kvX(S, G, d, VW, VH, Z, t, dt, FZ, FH)))) {
      c.save();
      if (d.shake > 0) c.translate(Math.sin(t * 70) * d.shake * 10, Math.cos(t * 57) * d.shake * 6);
      {
        const ox = Math.floor((((d.bg * 1.6) % 1600) + 1600) % 1600),
          w1 = Math.min(VW, 1600 - ox);
        c.drawImage(ART.sky, ox, 0, w1, ART.sky.height, 0, 0, w1, ART.sky.height);
        if (w1 < VW) c.drawImage(ART.sky, 0, 0, VW - w1, ART.sky.height, w1, 0, VW - w1, ART.sky.height);
      }
      c.fillStyle = window.KartTracks && KartTracks.cur && KartTracks.cur.map ? fc('#4FB847', 0) : '#57C24E';
      c.fillRect(0, HY + 30, VW, VH);
      let x = 0,
        dx = -(base.curve * bp),
        maxy = VH,
        PEND = null;
      KX.Z = Z;
      for (let n = 0; n < DRAW; n++) {
        const sg = segs[(base.i + n) % N],
          loop = sg.i < base.i,
          cz = CZ - (loop ? G.LEN : 0);
        project(sg.p1, d.x * RW - x, py + KartArt.camH() + FH, cz, VH, HY);
        project(sg.p2, d.x * RW - x - dx, py + KartArt.camH() + FH, cz, VH, HY);
        x += dx;
        dx += sg.curve;
        sg.clip = maxy;
        sg.n = n;
        const a = sg.p1.s,
          b = sg.p2.s;
        if (sg.p1.cz <= camD || b.y >= a.y || b.y >= maxy) {
          sg.vis = 0;
          PEND = null;
          continue;
        }
        sg.vis = 1;
        let x1 = a.x,
          y1 = a.y,
          w1 = a.w;
        if (y1 > maxy) {
          const f = (y1 - maxy) / (y1 - b.y);
          x1 = lerp(a.x, b.x, f);
          w1 = lerp(a.w, b.w, f);
          y1 = maxy;
        }
        if (PEND) {
          x1 = PEND[0];
          y1 = PEND[1];
          w1 = PEND[2];
        }
        if (n > 16 && (y1 - b.y) * Z < 1.4 && !sg.line && !sg.ramp && sg.pad === undefined && n < DRAW - 1) {
          if (!PEND) PEND = [x1, y1, w1];
          continue;
        }
        PEND = null;
        const alt = Math.floor(sg.i / 3) % 2,
          ri = Math.floor(sg.i / 2) % 2,
          fog = (1 - Math.exp(-((n / DRAW) ** 2) * 3.2)) * 0.55;
        c.fillStyle = sg.tun
          ? fc(alt ? '#3E3552' : '#463C5C', fog)
          : sg.beach
            ? fc(alt ? '#F1D597' : '#F6DEA6', fog)
            : fc(alt ? '#4FB847' : '#6CD25C', fog);
        c.fillRect(0, b.y, VW, y1 - b.y);
        if (!sg.tun && !sg.beach)
          poly(c, x1, y1, w1 * 1.62, b.x, b.y, b.w * 1.62, fc(alt ? '#46A940' : '#5EC352', fog));
        if (sg.beach) KX.sea(c, sg, x1, y1, w1, b, fog);
        poly(
          c,
          x1,
          y1,
          w1 * 1.42,
          b.x,
          b.y,
          b.w * 1.42,
          sg.tun ? fc(alt ? '#6E6A80' : '#77738A', fog) : fc(alt ? '#E9D49A' : '#F0DDA8', fog),
        );
        poly(c, x1, y1, w1 * 1.2, b.x, b.y, b.w * 1.2, fc(ri ? '#E8394B' : '#FFFFFF', fog));
        poly(c, x1, y1, w1 * 1.03, b.x, b.y, b.w * 1.03, fc('#3A3D4E', fog));
        poly(
          c,
          x1,
          y1 + 1,
          w1,
          b.x,
          b.y,
          b.w,
          sg.tun ? fc(alt ? '#45485A' : '#4C4F62', fog) : fc(alt ? '#565C74' : '#626982', fog),
        );
        if (!sg.tun) poly(c, x1, y1 + 1, w1 * 0.62, b.x, b.y, b.w * 0.62, fc(alt ? '#5C6279' : '#686F88', fog));
        if (n < 46 && y1 - b.y > 0.6) {
          const q = sg.i;
          for (let k = 0; k < 9; k++) {
            const u = (((q * 37 + k * 53) % 97) / 97) * 1.84 - 0.92,
              v = ((q * 11 + k * 29) % 13) / 13,
              X = x1 + (b.x - x1) * v,
              W = w1 + (b.w - w1) * v,
              Y = y1 + (b.y - y1) * v,
              z = Math.max(0.6, W * 0.011);
            c.fillStyle = k % 3 ? 'rgba(40,44,60,.28)' : 'rgba(255,255,255,.16)';
            c.fillRect(X + W * u - z, Y - z * 0.35, z * 2, z * 0.7);
          }
          if (!sg.beach)
            for (let k = 0; k < 6; k++) {
              const sd = k % 2 ? 1 : -1,
                u = sd * (1.5 + (((q * 41 + k * 17) % 23) / 23) * 2.6),
                v = ((q * 7 + k * 31) % 11) / 11,
                X = x1 + (b.x - x1) * v,
                W = w1 + (b.w - w1) * v,
                Y = y1 + (b.y - y1) * v,
                z = Math.max(0.8, W * 0.016);
              c.strokeStyle = window.KartTracks
                ? KartTracks.tuft(alt)
                : alt
                  ? 'rgba(40,120,40,.55)'
                  : 'rgba(255,255,255,.22)';
              c.lineWidth = Math.max(0.6, z * 0.35);
              c.beginPath();
              c.moveTo(X + W * u - z, Y);
              c.lineTo(X + W * u - z * 0.3, Y - z * 1.4);
              c.moveTo(X + W * u, Y);
              c.lineTo(X + W * u + z * 0.2, Y - z * 1.8);
              c.moveTo(X + W * u + z, Y);
              c.lineTo(X + W * u + z * 0.6, Y - z * 1.3);
              c.stroke();
            }
        }
        if (sg.line) {
          const k = 8;
          for (let r2 = 0; r2 < 2; r2++)
            for (let i = 0; i < k; i++) {
              const u0 = -1 + (i * 2) / k,
                u1 = u0 + 2 / k,
                ya = lerp(y1, b.y, r2 / 2),
                yb = lerp(y1, b.y, (r2 + 1) / 2),
                xa = lerp(x1, b.x, r2 / 2),
                wa = lerp(w1, b.w, r2 / 2),
                xb = lerp(x1, b.x, (r2 + 1) / 2),
                wb = lerp(w1, b.w, (r2 + 1) / 2);
              c.fillStyle = (i + r2) % 2 ? '#fff' : '#1C1B3A';
              c.beginPath();
              c.moveTo(xa + wa * u0, ya);
              c.lineTo(xb + wb * u0, yb);
              c.lineTo(xb + wb * u1, yb);
              c.lineTo(xa + wa * u1, ya);
              c.fill();
            }
        } else if (alt && n < 160) {
          for (const u of [-0.34, 0.34])
            poly(
              c,
              x1 + w1 * u,
              y1,
              w1 * 0.016,
              b.x + b.w * u,
              b.y,
              b.w * 0.016,
              'rgba(255,255,255,' + (0.85 * (1 - fog)).toFixed(2) + ')',
            );
        }
        for (const u of [-0.955, 0.955])
          poly(c, x1 + w1 * u, y1 + 1, w1 * 0.022, b.x + b.w * u, b.y, b.w * 0.022, fc('#F4F4F4', fog));
        if (sg.surf && window.KartExtras) KartExtras.drawSurf(c, sg, x1, y1, w1, b, fog, poly, fc);
        if (sg.ramp) {
          c.fillStyle = sg.i % 2 ? '#3FA7FF' : '#7FD3FF';
          c.beginPath();
          c.moveTo(x1 - w1 * 0.9, y1);
          c.lineTo(b.x - b.w * 0.9, b.y);
          c.lineTo(b.x + b.w * 0.9, b.y);
          c.lineTo(x1 + w1 * 0.9, y1);
          c.fill();
          c.fillStyle = 'rgba(255,255,255,.9)';
          for (const u of [-0.6, -0.2, 0.2, 0.6]) {
            const ym = (y1 + b.y) / 2,
              xm = (x1 + b.x) / 2 + ((w1 + b.w) / 2) * u,
              ww = ((w1 + b.w) / 2) * 0.11;
            c.beginPath();
            c.moveTo(xm - ww, ym + ww * 0.28);
            c.lineTo(xm, ym - ww * 0.45);
            c.lineTo(xm + ww, ym + ww * 0.28);
            c.lineTo(xm, ym + ww * 0.05);
            c.fill();
          }
        }
        if (sg.pad !== undefined) {
          const u0 = sg.pad - 0.17,
            u1 = sg.pad + 0.17;
          c.fillStyle = sg.i % 2 ? '#FF9A3D' : '#FFD24A';
          c.beginPath();
          c.moveTo(x1 + w1 * u0, y1);
          c.lineTo(b.x + b.w * u0, b.y);
          c.lineTo(b.x + b.w * u1, b.y);
          c.lineTo(x1 + w1 * u1, y1);
          c.fill();
          c.fillStyle = 'rgba(255,255,255,.85)';
          const ym = (y1 + b.y) / 2,
            xm = (x1 + b.x) / 2 + ((w1 + b.w) / 2) * sg.pad,
            ww = ((w1 + b.w) / 2) * 0.08;
          c.beginPath();
          c.moveTo(xm - ww, ym + ww * 0.3);
          c.lineTo(xm, ym - ww * 0.5);
          c.lineTo(xm + ww, ym + ww * 0.3);
          c.lineTo(xm, ym);
          c.fill();
        }
        if (n < 18) {
          let q = sg.i * 9301 + 49297;
          c.fillStyle = 'rgba(40,40,50,.18)';
          for (let k = 0; k < 4; k++) {
            q = (q * 233280 + 12345) % 1e6;
            const u = q / 5e5 - 1,
              v = (q % 997) / 997,
              yy = lerp(y1, b.y, v),
              xx = lerp(x1, b.x, v) + lerp(w1, b.w, v) * u * 0.95,
              r2 = lerp(w1, b.w, v) * 0.01;
            if (r2 > 0.4) c.fillRect(xx - r2 * 2.2, yy - r2 * 0.6, r2 * 4.4, r2 * 1.2);
          }
        }
        maxy = b.y;
      }
      const bucket = {},
        putB = (z, o) => {
          const sg = findSeg(G, z),
            n = (sg.i - base.i + N) % N;
          if (n >= DRAW) return;
          o.pp = (((z % SEG) + SEG) % SEG) / SEG;
          (bucket[n] = bucket[n] || []).push(o);
        };
      for (const C of G.cpu) putB(C.z, { k: 'cpu', C });
      if (G.intro > 0) putB(d.z + PZ, { k: 'me' });
      for (const h of G.haz)
        putB(h.z, { k: 'banana', x: h.x, fy: h.fly > 0 ? Math.sin(Math.PI * (1 - h.fly / h.fly0)) : 0 });
      for (const p of G.shells) putB(p.z, { k: p.k || 'shell', x: p.x });
      for (let n = DRAW - 1; n >= 1; n--) {
        const sg = segs[(base.i + n) % N];
        if (!sg.p1.s.sc || sg.p1.cz <= camD) continue;
        const sc = sg.p1.s.sc,
          clip = sg.clip;
        c.globalAlpha = n > DRAW * 0.7 ? Math.max(0, 1 - (n - DRAW * 0.7) / (DRAW * 0.3)) : 1;
        for (const sp of sg.sp) {
          const img = SPR[sp.k];
          const w = (sp.w * RW * sc * VW) / 2,
            h = (w * img.height) / img.width,
            X = sg.p1.s.x + (sc * sp.x * RW * VW) / 2 - w / 2,
            Y = sg.p1.s.y - h;
          if (n < 4 || h < 5 || (n > 70 && Math.abs(sp.x) > 3)) continue;
          const big = n < 7 && h > VH * 0.4;
          if (big) c.globalAlpha = 0.35;
          drawClip(c, img, X, Y, w, h, clip);
          if (big) c.globalAlpha = 1;
        }
        if (
          sg.line &&
          n > 2 &&
          (() => {
            const A = window.kartItems && kartItems.arch;
            if (!A || !A.complete || !A.naturalWidth) return false;
            const a = sg.p1.s,
              w = a.w * ((window.KartPictureKit && KartPictureKit.archK) || 2.7),
              h = (w * A.naturalHeight) / A.naturalWidth;
            if (a.y - h < clip) {
              c.save();
              c.beginPath();
              c.rect(0, 0, VW, clip);
              c.clip();
              c.drawImage(A, a.x - w / 2, a.y - h, w, h);
              c.restore();
            }
            return true;
          })()
        ) {
        } else if ((sg.arch && n > 7) || (sg.line && n > 2)) {
          const a = sg.p1.s,
            w = a.w * 1.2,
            hh = a.w * (sg.line ? 0.95 : 0.8),
            top = a.y - hh;
          if (top < clip) {
            c.save();
            c.beginPath();
            c.rect(0, 0, VW, clip);
            c.clip();
            const pw = Math.max(2, a.w * 0.035);
            c.fillStyle = sg.line ? '#1C1B3A' : '#E23B4A';
            c.fillRect(a.x - w - pw / 2, top, pw, hh);
            c.fillRect(a.x + w - pw / 2, top, pw, hh);
            if (sg.line) {
              c.fillRect(a.x - w, top, w * 2, hh * 0.2);
              const cw = (w * 2) / 16;
              for (let i = 0; i < 16; i++)
                for (let j = 0; j < 2; j++)
                  if ((i + j) % 2) {
                    c.fillStyle = '#fff';
                    c.fillRect(a.x - w + i * cw, top + j * hh * 0.1, cw, hh * 0.1);
                  }
            } else {
              const L = ['#FF4F7B', '#FFC83D', '#3DD68C', '#4FA3FF'];
              for (let i = 0; i <= 14; i++) {
                const u = i / 14,
                  xx = lerp(a.x - w, a.x + w, u),
                  yy = top - Math.sin(u * Math.PI) * hh * 0.125;
                c.fillStyle = L[i % 4];
                c.beginPath();
                c.arc(xx, yy, Math.max(1.5, a.w * 0.05), 0, 7);
                c.fill();
              }
            }
            c.restore();
          }
        }
        if (sg.boxes)
          for (const bx of sg.boxes)
            if (G.t > bx.gone)
              box(
                c,
                sg.p1.s.x + (sc * bx.x * RW * VW) / 2,
                sg.p1.s.y,
                Math.min(44, ((sc * RW * VW) / 2) * 0.2),
                t + bx.x,
                clip,
              );
        if (sg.coins)
          for (const cn of sg.coins)
            if (!d.got.has(cn.id))
              coin(c, sg.p1.s.x + (sc * cn.x * RW * VW) / 2, sg.p1.s.y, ((sc * RW * VW) / 2) * 0.055, t, clip);
        if (bucket[n])
          for (const it of bucket[n]) {
            const a = sg.p1.s,
              b = sg.p2.s,
              sx0 = lerp(a.x, b.x, it.pp),
              sy0 = lerp(a.y, b.y, it.pp),
              k = (lerp(a.sc, b.sc, it.pp) * RW * VW) / 2;
            if (it.k === 'me') {
              kart(c, sx0 + d.x * k, sy0, k * 0.34, {
                col: PCOL[me] || '#FF2D87',
                hair: '#5A3A22',
                me: 1,
                lean: 0,
                t,
              });
              continue;
            }
            if (it.k === 'cpu') {
              const C = it.C,
                cd = n * SEG + it.pp * SEG - bp * SEG;
              if (cd < PZ * 0.9 || C.hide) continue;
              if (C.team != null && window.KartTeams) KartTeams.mark(c, sx0 + C.x * k, sy0, k, C);
              c.globalAlpha = C.gh ? 0.45 : 1;
              kart(c, sx0 + C.x * k, sy0, k * 0.34 * (C.shr > 0 ? 0.55 : 1), {
                npc: C.nid,
                col: C.col,
                hair: C.hair,
                lean: C.lean + (Math.abs(sg.curve) >= 3 ? Math.sign(sg.curve) * 0.9 : 0),
                t,
                spin: C.spinA,
              });
              c.globalAlpha = 1;
              if (n < 34 && Math.abs(sg.curve) >= 3 && !C.spinA)
                sparks(c, sx0 + C.x * k, sy0, k * 0.34, { drift: { t: C.wob > 3 ? 1.7 : 1 } }, t);
              if (n < 24 && k * 0.34 > 24 && G.cd <= 0) {
                const fs = Math.max(17, Math.min(21, k * 0.05));
                txt(c, C.name, sx0 + C.x * k, sy0 - k * 0.34 * 1.3, fs, '#fff', 'center', C.col);
              }
              c.globalAlpha = 1;
            } else if (n >= 2) {
              const ir = Math.max(7, k * (it.k === 'banana' ? 0.09 : 0.12));
              if (it.k !== 'banana') {
                c.globalAlpha = 0.35;
                c.fillStyle = it.k === 'red' ? '#FF6B6B' : '#7CFF8A';
                for (let j = 1; j < 4; j++) {
                  c.beginPath();
                  c.arc(sx0 + it.x * k, sy0 - ir * 0.6 + j * ir * 0.35, ir * (1 - j * 0.2), 0, 7);
                  c.fill();
                }
                c.globalAlpha = 1;
              }
              icon(c, it.k, sx0 + it.x * k, sy0 - ir * 0.6 - (it.fy || 0) * k * 0.4, ir);
            }
          }
        c.globalAlpha = 1;
        if (sg.tun) KX.ring(c, G, sg, VW, VH, n);
      }
      const myY = Math.min(HY + ((VH / 2) * KartArt.camH() * camD) / PZ + 6, VH * 0.83),
        mw = ((((0.36 * RW * VW) / 2) * camD) / PZ) * KartArt.camK();
      if (d.boost > 0 || d.inv > 0 || d.v > MAX * 0.97) {
        const fa = d.boost > 0 || d.inv > 0 ? 1 : 0.45;
        c.strokeStyle = d.inv > 0 ? '#FFE38A' : '#fff';
        c.lineWidth = 3;
        for (let i = 0; i < (fa < 1 ? 8 : 14); i++) {
          const a = (i % 2 ? 0.15 : Math.PI - 0.15) + ((i * 0.61) % 1) * (i % 2 ? 0.9 : -0.9),
            r0 = 180 + ((i * 97 + t * 1400) % 160),
            r1 = r0 + 60;
          c.globalAlpha = 0.45 * fa;
          c.beginPath();
          c.moveTo(VW / 2 + Math.cos(a) * r0, HY + 60 + Math.sin(a) * r0 * 0.8);
          c.lineTo(VW / 2 + Math.cos(a) * r1, HY + 60 + Math.sin(a) * r1 * 0.8);
          c.stroke();
        }
        c.globalAlpha = 1;
      }
      {
        const pct = d.v / MAX,
          off = Math.abs(d.x) > 1.02;
        G.puffs = G.puffs || [];
        if (pct > 0.1 && Math.random() < dt * (off ? 40 : 14))
          for (const sx of [-1, 1])
            G.puffs.push({
              x: VW / 2 + d.lean * 8 + sx * mw * 0.22,
              y: myY - mw * 0.12,
              vx: sx * (20 + Math.random() * 30),
              vy: 40 + Math.random() * 30,
              t: 0,
              dust: off,
            });
        for (let i = G.puffs.length - 1; i >= 0; i--) {
          const q = G.puffs[i];
          q.t += dt;
          q.x += q.vx * dt;
          q.y += q.vy * dt;
          if (q.t > 0.6) {
            G.puffs.splice(i, 1);
            continue;
          }
          c.globalAlpha = (1 - q.t / 0.6) * (q.dust ? 0.55 : 0.35);
          c.fillStyle = q.dust ? '#B98A55' : '#E8ECF4';
          c.beginPath();
          c.arc(q.x, q.y, 8 + q.t * 40, 0, 7);
          c.fill();
        }
        c.globalAlpha = 1;
      }
      G.myY = myY;
      if (!(G.intro > 0))
        kart(c, VW / 2 + d.lean * 8, myY + Math.sin(t * 38) * 1.4 * (d.v / MAX), mw, {
          col: PCOL[me] || '#FF2D87',
          hair: '#5A3A22',
          me: 1,
          lean: d.lean,
          t,
          spin: d.spinA,
          hop: KX.hopH(d),
          sq: d.sq,
          inv: d.inv > 0,
          v: d.v / MAX,
        });
      try {
        KartItems.draw(c, G, d, VW / 2 + d.lean * 8, myY, mw, t);
      } catch (e) {
        report(e);
      }
      if (d.item && d.roul <= 0 && KM.trail(d.item) && !G.fin) {
        const ty = myY + mw * 0.1 + Math.sin(t * 9) * 2;
        c.fillStyle = 'rgba(0,0,0,.25)';
        c.beginPath();
        c.ellipse(VW / 2 + d.lean * 14, ty + mw * 0.06, mw * 0.1, mw * 0.03, 0, 0, 7);
        c.fill();
        icon(c, d.item, VW / 2 + d.lean * 14, ty, mw * 0.12);
      }
      if (d.drift) sparks(c, VW / 2 + d.lean * 8, myY, mw, d, t);
      if (d.boost > 0) flames(c, VW / 2 + d.lean * 8, myY, mw, t);
      KX.drawParts(c, G);
      c.restore();
    } else {
      try {
        __kvPost(c, S, G, d, VW, VH, t, dt);
      } catch (e) {
        console.warn('kv3 post', e);
      }
    }
    KX.touch(c, S, VW, VH);
    const __hk = window.Kart3D && Kart3D.on && Kart3D.hudK ? Kart3D.hudK(VW, VH, S) : 1,
      __hW = VW / __hk,
      __hH = VH / __hk;
    c.save();
    c.scale(__hk, __hk);
    if (!(G.intro > 0)) {
      const bs = 88,
        bx = 18,
        by = 84,
        __ie = !d.item && !(d.roul > 0) && !!(window.kartMode && kartMode());
      if (__ie) {
        /* empty: the ITEM button shows it */
      } else if (window.kartWordsHidden && kartWordsHidden()) {
        const cx = bx + bs / 2,
          cy = by + bs / 2,
          ig = c.createRadialGradient(cx, cy - bs * 0.2, 4, cx, cy, bs / 2);
        ig.addColorStop(0, 'rgba(255,255,255,.97)');
        ig.addColorStop(0.62, 'rgba(214,224,244,.94)');
        ig.addColorStop(1, 'rgba(150,162,196,.96)');
        c.fillStyle = ig;
        c.beginPath();
        c.arc(cx, cy, bs / 2, 0, 7);
        c.fill();
        c.lineWidth = 11;
        c.strokeStyle = '#1C1B3A';
        c.beginPath();
        c.arc(cx, cy, bs / 2 + 5, 0, 7);
        c.stroke();
        c.lineWidth = 6;
        c.strokeStyle = d.item ? '#FFD24A' : '#fff';
        c.beginPath();
        c.arc(cx, cy, bs / 2 + 1, 0, 7);
        c.stroke();
      } else {
        const ig = c.createLinearGradient(0, by, 0, by + bs);
        ig.addColorStop(0, 'rgba(80,140,255,.75)');
        ig.addColorStop(1, 'rgba(28,27,84,.8)');
        c.fillStyle = ig;
        rr(c, bx, by, bs, bs, 22);
        c.fill();
        c.lineWidth = 7;
        c.strokeStyle = '#1C1B3A';
        rr(c, bx, by, bs, bs, 22);
        c.stroke();
        c.lineWidth = 4;
        c.strokeStyle = d.item ? '#FFD24A' : '#fff';
        rr(c, bx, by, bs, bs, 22);
        c.stroke();
        c.fillStyle = 'rgba(255,255,255,.25)';
        rr(c, bx + 8, by + 6, bs - 16, bs * 0.32, 14);
        c.fill();
      }
      const ik = d.roul > 0 ? KartArt.roul(G, d) : d.item;
      if (ik) {
        const ia = G.t - (G.itT || -9),
          is = ia < 0.35 && !d.roul ? 1 + 0.35 * Math.sin((ia / 0.35) * Math.PI) : 1;
        c.save();
        c.translate(bx + bs / 2, by + bs / 2 + 3);
        c.scale(is, is);
        icon(c, /^mush/.test(ik) ? 'mush' : ik, 0, 0, 34);
        if (/^mush[23]$/.test(ik) && !d.roul) txt(c, '×' + ik[4], 24, 26, 24, '#fff', 'center', '#1C1B3A');
        c.restore();
      }
      if (d.item && !d.roul) {
        c.globalAlpha = 0.35 + 0.35 * Math.sin(t * 6);
        c.lineWidth = 5;
        c.strokeStyle = '#FFE36B';
        rr(c, bx - 4, by - 4, bs + 8, bs + 8, 26);
        c.stroke();
        c.globalAlpha = 1;
      }
      if (d.q2) {
        c.fillStyle = '#FFD24A';
        c.strokeStyle = '#1C1B3A';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(bx + bs + 6, by + 12, 15, 0, 7);
        c.fill();
        c.stroke();
        txt(c, '+1', bx + bs + 6, by + 13, 16, '#1C1B3A');
      }
      if (!(window.kartWordsHidden && kartWordsHidden())) {
        c.fillStyle = 'rgba(28,27,84,.55)';
        rr(c, __hW / 2 - 56, 22, 112, 48, 24);
        c.fill();
        txt(
          c,
          `LAP ${Math.min(G.laps, Math.max(1, G.lap + 1))}/${G.laps}`,
          __hW / 2,
          47,
          25,
          G.lap >= G.laps - 1 ? '#FF9AD0' : '#fff',
        );
      }
      {
        const R = 58,
          cx = __hW - 80,
          cy = 92,
          [x0, x1, y0, y1] = G.mb,
          sk = (R * 1.7) / Math.max(x1 - x0, y1 - y0),
          mx = (x0 + x1) / 2,
          my = (y0 + y1) / 2,
          P = ([a, b]) => [cx + (a - mx) * sk, cy + (b - my) * sk];
        c.lineJoin = 'round';
        c.beginPath();
        for (let i = 0; i < N; i += 6) {
          const [a, b] = P(G.map[i]);
          i ? c.lineTo(a, b) : c.moveTo(a, b);
        }
        c.closePath();
        c.lineWidth = 11;
        c.strokeStyle = 'rgba(28,27,84,.55)';
        c.stroke();
        c.lineWidth = 6;
        c.strokeStyle = 'rgba(255,255,255,.92)';
        c.stroke();
        for (const C of G.cpu) {
          if (C.hide) continue;
          const [a, b] = P(G.map[Math.floor(C.z / SEG) % N]);
          c.fillStyle = C.col;
          c.beginPath();
          c.arc(a, b, 5, 0, 7);
          c.fill();
        }
        const [a, b] = P(G.map[Math.floor((d.z + PZ) / SEG) % N]);
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(a, b, 10, 0, 7);
        c.fill();
        c.fillStyle = PCOL[me] || '#FF2D87';
        c.beginPath();
        c.arc(a, b, 7, 0, 7);
        c.fill();
      }
      KX.list(c, G, d, t, Z, PZ);
      c.fillStyle = 'rgba(28,27,84,.55)';
      rr(c, 20, __hH - 66, window.kartWordsHidden && kartWordsHidden() ? 262 : 130, 46, 14);
      c.fill();
      if (window.kartWordsHidden && kartWordsHidden())
        txt(
          c,
          `LAP ${Math.min(G.laps, Math.max(1, G.lap + 1))}/${G.laps}`,
          152,
          __hH - 43,
          26,
          G.lap >= G.laps - 1 ? '#FF9AD0' : '#fff',
          'left',
        );
      coin(c, 46, __hH - 26, 11, t, 1e9);
      {
        const ca = G.t - (G.cbT || -9),
          cs = ca < 0.3 ? 1 + 0.3 * Math.sin((ca / 0.3) * Math.PI) : 1;
        c.save();
        c.translate(62, __hH - 43);
        c.scale(cs, cs);
        txt(c, `× ${d.coins}`, 0, 0, 28, d.coins >= 10 ? '#FFD24A' : '#fff', 'left');
        c.restore();
      }
      if (G.lastPl !== G.place) {
        KX.placeChg(G, G.lastPl, G.place);
        G.lastPl = G.place;
        G.plT = G.t;
      }
      const bz = G.t - (G.plT || -9) < 0.5 ? 1 + Math.sin(((G.t - G.plT) / 0.5) * Math.PI) * 0.35 : 1;
      const PI2 = placeImg(G.place);
      c.save();
      c.translate(__hW - 10 - PI2.w * 0.36, __hH - 58);
      c.scale(bz * 0.72, bz * 0.72);
      c.drawImage(PI2.cv, -PI2.w / 2, -PI2.h + 70, PI2.w, PI2.h);
      c.restore();
    }
    for (let i = G.pops.length - 1; i >= 0; i--) {
      const p = G.pops[i];
      p.t += dt;
      if (p.t > 1.3) {
        G.pops.splice(i, 1);
        continue;
      }
      const k = p.t < 0.32 ? KX.ease.el(p.t / 0.32) : 1;
      c.globalAlpha = Math.max(0, Math.min(1, (1.3 - p.t) / 0.14, p.t / 0.05));
      c.save();
      c.translate(__hW / 2, __hH * 0.3 - Math.max(0, p.t - 0.5) * 30);
      c.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k);
      c.rotate(-0.05);
      txt(c, p.s, 0, 0, p.size, p.col, 'center', '#1C1B3A');
      c.restore();
      c.globalAlpha = 1;
    }
    if (!(G.intro > 0) && (G.cd > 0 || G.goT > 0)) {
      const n = Math.ceil(G.cd),
        go = G.cd <= 0,
        fr = go ? 0 : 1 - (G.cd - (n - 1));
      c.save();
      c.translate(__hW / 2, HY - 10);
      const sc0 = go ? 1.15 : 1.5 - fr * 0.45;
      c.scale(sc0, sc0);
      c.globalAlpha = go ? Math.max(0, Math.min(1, G.goT / 0.5)) : 1;
      txt(c, go ? 'GO!' : String(n), 0, 0, 130, go ? '#3DD68C' : n === 1 ? '#FFD24A' : '#fff', 'center', '#1C1B3A');
      c.restore();
      c.globalAlpha = 1;
      if (!go && n === 3) txt(c, 'Get ready', __hW / 2, HY + 78, 24, '#fff', 'center', '#1C1B3A');
    }
    if (G.cs && G.cs.length) {
      for (const q of G.cs) {
        q.t += dt;
        coin(
          c,
          __hW / 2 + Math.cos(q.a) * q.t * 300,
          __hH - 170 + Math.sin(q.a) * q.t * 300 + q.t * q.t * 520,
          12,
          t,
          1e9,
        );
      }
      G.cs = G.cs.filter(q => q.t < 0.9);
    }
    if (G.inc && !G.fin) {
      const bl = Math.floor(t * 8) % 2;
      c.save();
      c.translate(74, __hH - 150);
      c.fillStyle = bl ? '#FF3B30' : '#FFD24A';
      c.strokeStyle = '#1C1B3A';
      c.lineWidth = 4;
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(0, -34);
      c.lineTo(36, 26);
      c.lineTo(-36, 26);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
      icon(c, 'red', 74, __hH - 140, 17);
      txt(c, 'SHELL!', 74, __hH - 104, 17, '#fff', 'center', '#1C1B3A');
    }
    if (G.flash > 0) {
      c.fillStyle = 'rgba(255,255,225,' + Math.min(0.85, G.flash * 2.2) + ')';
      c.fillRect(0, 0, __hW, __hH);
      G.flash -= dt;
    }
    if (G.fin) {
      KX.fin(c, S, G, __hW, __hH, t, dt, Z);
    }
    if (false) {
      const go = S.t > 0.8;
      c.globalAlpha = Math.min(1, (1.4 - S.t) * 3);
      txt(c, go ? 'GO!' : 'READY', __hW / 2, HY - 20, go ? 96 : 64, go ? '#3DD68C' : '#fff', 'center', '#1C1B3A');
      c.globalAlpha = 1;
    }

    c.restore();
    const k0 = cv.width / 100;
    c.setTransform(k0, 0, 0, k0, 0, 0);
  },
});
