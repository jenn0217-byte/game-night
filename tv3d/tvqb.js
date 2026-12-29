/* Made by tools/one-phone-screens.js from public/games/tvqb.js. Do not edit here. */
/* Made by tools/build.js from src/games/tvqb. Change it there. */
(() => {
  // QB Toss: routes, colours and names
  /*
   * QB Toss on the TV, 2-5 players: a passing challenge in the phone QB Toss's Retro Bowl look (same
   * pixel players, palettes and route shapes as the phone game). One big field on the TV; players
   * take turns at quarterback. Touch the phone to hike, drag to move the target on the TV, let go to
   * throw. Three receivers run routes against man coverage and a safety; a catch scores the yards
   * gained (they run after the catch until tackled), a touchdown scores 50. The TV runs the play (all
   * in yards) and reports the result to the server.
   */
  const { esc } = L;
  const paint = (el, h) => {
    if (el.__hk === h && el.firstChild) return false;
    el.__hk = h;
    return L.paint(el, h);
  };
  const colOf = (S, s) => (S.chars && S.chars.cols && S.chars.cols[s]) || (L.pcol && L.pcol[s]) || '#4FA3FF';
  const nm = (S, s) => esc((S.names || {})[s] || s);
  /*
   * field geometry: yards. X downfield from the line of scrimmage, Y across (0 = top sideline). Pixel
   * buffer 480x270, x4 on the TV
   */
  const FH = 53.3,
    MID = FH / 2,
    GZ = 35,
    XMIN = -14,
    SACK_T = 6.2;

  /* pixel players from the phone QB Toss (BODY/LEGS/CROUCH, 9 px wide) */

  const RT = {
    go: [[18, 0]],
    slant: [
      [3, 0],
      [8, 6],
    ],
    out: [
      [7, 0],
      [0, -6],
    ],
    in: [
      [8, 0],
      [0, 8],
    ],
    post: [
      [8, 0],
      [11, 5],
    ],
    corner: [
      [8, 0],
      [9, -5],
    ],
    curl: [
      [10, 0],
      [-2, 1],
    ],
    seam: [[16, 0]],
    drag: [
      [2, 0],
      [2, 11],
    ],
    flat: [
      [1, 0],
      [2, -7],
    ],
    wheel: [
      [1, -4],
      [13, 0],
    ],
    angle: [
      [2, -3],
      [3, 6],
    ],
  };
  const WRR = ['go', 'slant', 'out', 'in', 'post', 'corner', 'curl'],
    TER = ['seam', 'drag', 'out', 'curl'];
  const hex = h => {
      const n = parseInt(h.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    },
    mix = (h, t, f) => {
      const a = hex(h),
        b = hex(t);
      return (
        '#' +
        a
          .map((v, i) =>
            Math.round(v + (b[i] - v) * f)
              .toString(16)
              .padStart(2, '0'),
          )
          .join('')
      );
    };
  const palFor = col => ({
    H: col,
    h: mix(col, '#000000', 0.35),
    L: mix(col, '#ffffff', 0.3),
    M: '#D8D8D8',
    J: col,
    D: mix(col, '#000000', 0.3),
    j: '#FFFFFF',
    W: '#EDEDED',
    w: '#B9B9B9',
    K: col,
  });

  // QB Toss: whistle, crowd and catch
  /* crisp pixel text (same trick as the phone game: draw small, cut the alpha) */

  /* soft sounds only */
  function snd(k) {
    if (window.SoundKit && L.sfx) {
      L.sfx({ hike: 'tap', throw: 'throw', catch: 'hit', td: 'strike', no: 'miss', tackle: 'bighit' }[k] || k);
      return;
    }
    try {
      const A = L.ac && L.ac();
      if (!A || L.muted) return;
      const tone = (f, d, vol, t0, type, slide) => {
        const t = A.currentTime + (t0 || 0),
          o = A.createOscillator(),
          g = A.createGain();
        o.type = type || 'sine';
        o.frequency.setValueAtTime(f, t);
        if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g).connect(A.destination);
        o.start(t);
        o.stop(t + d + 0.03);
      };
      if (k === 'hike') {
        tone(520, 0.07, 0.14, 0, 'triangle');
        tone(390, 0.09, 0.12, 0.09, 'triangle');
      } else if (k === 'throw') tone(300, 0.22, 0.14, 0, 'sine', 520);
      else if (k === 'catch') {
        tone(660, 0.12, 0.2, 0, 'triangle');
        tone(880, 0.18, 0.16, 0.08, 'triangle');
      } else if (k === 'td') [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 0.18, i * 0.11, 'triangle'));
      else if (k === 'no') tone(300, 0.3, 0.12, 0, 'sine', 220);
      else if (k === 'tackle') tone(170, 0.16, 0.3, 0, 'sine', 90);
    } catch (error) {
      report(error);
    }
  }

  // QB Toss: where everybody runs
  /* the play (TV only) */
  let W = null;
  const rngOf = (gid, kid) => {
    let h = 2166136261;
    for (const ch of String(gid) + ':qb:' + kid) {
      h ^= ch.charCodeAt(0);
      h = Math.imul(h, 16777619);
    }
    let s = h >>> 0 || 1;
    return () => {
      s ^= s << 13;
      s >>>= 0;
      s ^= s >> 17;
      s ^= s << 5;
      s >>>= 0;
      return s / 4294967296;
    };
  };
  const pathOf = p => {
    const sg = p.y0 < MID ? 1 : -1;
    let x = p.x0,
      y = p.y0;
    const pts = [[x, y]];
    for (const [f, i] of p.rt) {
      x += f;
      y += i * sg;
      pts.push([x, y]);
    }
    return pts;
  };
  function posOn(p, d) {
    const pts = p.pts;
    let x = pts[0][0],
      y = pts[0][1];
    for (let k = 1; k < pts.length; k++) {
      const dx = pts[k][0] - x,
        dy = pts[k][1] - y,
        Ln = Math.hypot(dx, dy) || 1;
      if (d <= Ln) return [x + (dx * d) / Ln, y + (dy * d) / Ln];
      d -= Ln;
      x = pts[k][0];
      y = pts[k][1];
    }
    const n = pts.length,
      dx = pts[n - 1][0] - pts[n - 2][0],
      dy = pts[n - 1][1] - pts[n - 2][1],
      Ln = Math.hypot(dx, dy) || 1;
    return [x + (dx / Ln) * d * 0.8, y + (dy / Ln) * d * 0.8];
  }
  const clampF = q => {
    q.x = Math.max(XMIN + 1, Math.min(GZ + 10.5, q.x));
    q.y = Math.max(0.6, Math.min(FH - 0.6, q.y));
  };
  const mv = (p, tx, ty, sp, dt) => {
    const dx = tx - p.x,
      dy = ty - p.y,
      d = Math.hypot(dx, dy);
    if (d < 0.03) {
      p.vx = 0;
      p.vy = 0;
      return 0;
    }
    const s = Math.min(d, sp * dt);
    p.vx = (dx / d) * sp;
    p.vy = (dy / d) * sp;
    p.x += (dx / d) * s;
    p.y += (dy / d) * s;
    return d;
  };
  /* the play the server's numbers stand for: the TV runs it, the quarterback's phone draws it as a play card */
  function linedUp(p, S0) {
    const r = rngOf(p.gid, p.kid),
      lv = p.level,
      pick = a => a[Math.floor(r() * a.length)];
    const top = Math.round(4 + r() * 4),
      bot = Math.round(FH - 4 - r() * 4),
      slot = r() < 0.5 ? MID - 9 - r() * 3 : MID + 9 + r() * 3;
    const wr = [
      [top, pick(WRR)],
      [bot, pick(WRR)],
      [slot, pick(TER)],
    ].map(([y0, rt], i) => {
      const q = {
        i,
        x0: -1,
        y0,
        rt: RT[rt],
        name: rt,
        sp: 7.3 + r() * 0.9,
        d: 0,
        x: -1,
        y: y0,
        vx: 0,
        vy: 0,
        sk: Math.floor(r() * 5),
      };
      q.pts = pathOf(q);
      return q;
    });
    const db = wr.map(q => {
      const sg = q.y0 < MID ? 1 : -1;
      return {
        x: 6.5 - lv * 0.3 + r() * 1.2,
        y: q.y0 + sg * 1.2,
        vx: 0,
        vy: 0,
        sp: q.sp * (0.84 + lv * 0.018),
        man: q,
        sk: Math.floor(r() * 5),
      };
    });
    const saf = {
      x: 15 + r() * 3,
      y: MID + (r() - 0.5) * 6,
      vx: 0,
      vy: 0,
      sp: 6.7 + lv * 0.08,
      sk: Math.floor(r() * 5),
    };
    const ol = [-2.6, 0, 2.6].map(dy => ({ x: -0.8, y: MID + dy, sk: Math.floor(r() * 5) })),
      dl = [-1.4, 1.4].map(dy => ({ x: 0.9, y: MID + dy, x0: 0.9, sk: Math.floor(r() * 5) }));
    return {
      gid: p.gid,
      kid: p.kid,
      s: p.kicker,
      lv,
      r,
      wr,
      db,
      saf,
      ol,
      dl,
      qb: { x: -6, y: MID, sk: Math.floor(r() * 5) },
      t: 0,
      hiked: false,
      aim: { x: 12, y: MID },
      aimOn: false,
      ball: null,
      car: null,
      res: null,
      sent: false,
      tl: 0,
      autoT: 1.8 + r() * 0.8,
      pal: palFor(colOf(S0, p.kicker)),
      pk: 'o' + colOf(S0, p.kicker),
      fx: [],
    };
  }

  // QB Toss: the throw
  function throwTo(x, y) {
    if (W.ball || W.res) return;
    const d = Math.hypot(x - W.qb.x, y - W.qb.y);
    W.ball = { x0: W.qb.x + 0.6, y0: W.qb.y - 0.2, tx: x, ty: y, t: 0, dur: 0.38 + d / 40, d };
    W.thrownAt = W.t;
    snd('throw');
    // the defender nearest the landing spot breaks on the ball a moment later
    W.hawk = Math.hypot(W.saf.x - x, W.saf.y - y) < 9 ? W.saf : null; // only the safety breaks on the ball; the cornerbacks stay on their man
  }
  function autoThrow(lv) {
    // nobody at the phone: throw to the most open receiver, leading him
    let best = null,
      bs = -1;
    for (const q of W.wr) {
      const sep = Math.min(...[...W.db, W.saf].map(d => Math.hypot(d.x - q.x, d.y - q.y))) + q.x * 0.05;
      if (sep > bs) {
        bs = sep;
        best = q;
      }
    }
    let tx = best.x,
      ty = best.y;
    for (let k = 0; k < 4; k++) {
      const dur = 0.38 + Math.hypot(tx - W.qb.x, ty - W.qb.y) / 40,
        [nx, ny] = posOn(best, best.d + best.sp * dur);
      tx = nx;
      ty = ny;
    }
    const off = { easy: 8, hard: 0.5 }[lv] || 3;
    throwTo(tx + (W.r() - 0.5) * off, ty + (W.r() - 0.5) * off);
  }
  function finish(pts, txt, yds) {
    if (W.res) return;
    W.res = { pts, txt, yds, t: W.t };
    snd(pts >= 50 ? 'td' : pts ? 'tackle' : 'no');
    if (!W.sent) {
      W.sent = true;
      L.g('res', { kid: W.kid, pts, txt, yds });
    }
  }

  // QB Toss: one step of the play
  function step(S0, dt) {
    const p = S0.pub;
    if (W.res && W.t - W.res.t > 4) return;
    W.t += dt;
    const lv = W.lv;
    if (p.shot && p.shot.kid === W.kid && !W.ball) throwTo(p.shot.x, p.shot.y);
    if (p.auto && !W.ball && W.t >= W.autoT) autoThrow(p.lv);
    // receivers run their routes; the one the ball is coming to drifts toward it
    for (const q of W.wr) {
      if (W.car === q) continue;
      const px = q.x,
        py = q.y;
      q.d += q.sp * dt;
      let [x, y] = posOn(q, q.d);
      if (W.ball && !W.res && W.ball.t > W.ball.dur * 0.45) {
        const B = W.ball,
          dd = Math.hypot(B.tx - x, B.ty - y);
        if (dd < 4.5) {
          const k = Math.min(1, (1 - dd / 4.5) * 0.9);
          x += (B.tx - x) * k * 0.5;
          y += (B.ty - y) * k * 0.5;
        }
      }
      q.x = x;
      q.y = y;
      clampF(q);
      q.vx = (q.x - px) / dt;
      q.vy = (q.y - py) / dt;
    }
    // man coverage: each defender trails his receiver; better coverage in later rounds
    if (!W.car)
      for (const d of W.db) {
        const q = d.man,
          sp = Math.hypot(q.vx, q.vy) || 1,
          trail = 1.7 - lv * 0.11;
        mv(d, q.x - (q.vx / sp) * trail, q.y - (q.vy / sp) * trail * 0.6 + (q.y0 < MID ? 0.5 : -0.5), d.sp, dt);
      }
    if (!W.car) {
      const S = W.saf;
      if (W.hawk === S && W.ball && W.t - W.thrownAt > 0.4 - lv * 0.02) mv(S, W.ball.tx, W.ball.ty, S.sp, dt);
      else {
        const deep = W.wr.reduce((a, b) => (b.x > a.x ? b : a));
        mv(S, Math.max(14, deep.x + 4), S.y + (deep.y - S.y) * 0.5, S.sp * (deep.x > 8 ? 1 : 0.4), dt);
      }
    }
    // pass rush: the line holds them off until the sack
    if (!W.ball && !W.res) for (const d of W.dl) d.x = d.x0 - Math.min(1, W.t / SACK_T) * (d.x0 - W.qb.x - 1.2);
    if (!W.ball && !W.res && W.t >= SACK_T) {
      finish(0, 'SACKED!', 0);
      W.sacked = true;
    }
    // the ball in the air
    const B = W.ball;
    if (B && !B.done) {
      B.t += dt;
      if (B.t >= B.dur) {
        B.done = true;
        land(B);
      }
    }
    // after the catch: run for it, everyone chases
    if (W.car && !W.res) {
      const c = W.car,
        ch = [...W.db, W.saf].reduce((a, b) =>
          Math.hypot(b.x - c.x, b.y - c.y) < Math.hypot(a.x - c.x, a.y - c.y) ? b : a,
        ),
        dy = Math.abs(ch.y - c.y) < 5 && ch.x > c.x - 1 ? Math.sign(c.y - ch.y || 1) * 0.65 : 0;
      mv(c, c.x + 3, c.y + dy * 3, c.sp, dt);
      clampF(c);
      for (const d of [...W.db, W.saf])
        mv(d, c.x + c.vx * 0.3, c.y + c.vy * 0.3, d === W.saf ? 7.6 : 7.9 + lv * 0.05, dt);
      if (c.x >= GZ) finish(50, 'TOUCHDOWN!', GZ);
      else if ([...W.db, W.saf].some(d => Math.hypot(d.x - c.x, d.y - c.y) < 0.95) || W.t - W.caughtAt > 7) {
        const yds = Math.max(0, Math.round(c.x));
        finish(yds ? yds : 0, yds ? 'CATCH!' : 'NO GAIN', yds);
        W.downAt = W.t;
      }
    }
  }
  function land(B) {
    const x = B.tx,
      y = B.ty,
      out = y < 0 || y > FH || x > GZ + 10;
    let rc = null,
      rd = 1e9;
    for (const q of W.wr) {
      const d = Math.hypot(q.x - x, q.y - y);
      if (d < rd) {
        rd = d;
        rc = q;
      }
    }
    let dd = 1e9;
    for (const q of [...W.db, W.saf]) dd = Math.min(dd, Math.hypot(q.x - x, q.y - y));
    const reach = 2.1 - W.lv * 0.05;
    W.dbg = {
      x: +x.toFixed(1),
      y: +y.toFixed(1),
      rd: +rd.toFixed(2),
      dd: +dd.toFixed(2),
      rc: rc && [+rc.x.toFixed(1), +rc.y.toFixed(1), rc.name],
    };
    // a receiver in reach usually catches it; a defender right on the ball contests it (more often in later rounds)
    if (!out && rc && rd < reach) {
      const contested = dd < 1.2 && dd < rd + 0.25,
        pCatch = contested ? (dd < rd ? 0.38 - W.lv * 0.02 : 0.62 - W.lv * 0.025) : 0.96;
      if (W.r() < pCatch) {
        W.car = rc;
        W.caughtAt = W.t;
        rc.x = x;
        rc.y = y;
        snd('catch');
        W.fx.push({ k: 'catch', t: W.t });
        if (x >= GZ) finish(50, 'TOUCHDOWN!', GZ);
        return;
      }
      return finish(0, dd < 0.6 && dd < rd && W.r() < 0.35 ? 'PICKED OFF!' : 'BROKEN UP!', 0);
    }
    if (!out && dd <= 0.8 && W.r() < 0.25 + W.lv * 0.02) return finish(0, 'PICKED OFF!', 0);
    finish(0, !out && dd <= 1.9 ? 'BROKEN UP!' : 'INCOMPLETE', 0);
  }

  // QB Toss: builds the field
  /*
   * drawing: real 3D field in the house look (toon shading, soft outlines, chunky players, the
   * quarterback is the player's own character). Same play, same yards, same rules as before.
   */
  const V = { T: null, ld: null, el: null };
  const loadT = () => V.ld || (V.ld = import('../c3d/vendor/three.module.min.js'));
  const FX0 = GZ - 112,
    FX1 = GZ + 12,
    GZ2 = GZ - 100; /* qbfull: whole 100-yard field + both end zones */ // field texture covers these yards
  function fieldTex(T, col, name) {
    const PPY = 30,
      w = Math.round((FX1 - FX0) * PPY),
      mg = 4,
      h = Math.round((FH + 2 * mg) * PPY),
      c0 = document.createElement('canvas');
    c0.width = w;
    c0.height = h;
    const c = c0.getContext('2d'),
      XX = x => (x - FX0) * PPY,
      YY = y => (y + mg) * PPY;
    c.fillStyle = '#2f8a2a';
    c.fillRect(0, 0, w, h);
    for (let X = GZ2 - 10; X < GZ + 10; X += 5) {
      c.fillStyle = Math.round(X / 5) % 2 ? '#3d9c32' : '#47ab39';
      c.fillRect(XX(X), YY(0), 5 * PPY + 1, FH * PPY);
    }
    // soft mowing grain
    let s = 11;
    const R = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,40,0,.05)';
      c.fillRect(R() * w, R() * h, 2 + R() * 5, 1 + R() * 2);
    }
    // end zone in the quarterback's colour, their name across it
    c.fillStyle = mix(col, '#000000', 0.12);
    c.fillRect(XX(GZ), YY(0), 10 * PPY, FH * PPY);
    {
      c.fillStyle = '#2b2f6b';
      c.fillRect(XX(GZ2 - 10), YY(0), 10 * PPY, FH * PPY);
      c.save();
      c.translate(XX(GZ2 - 5), YY(MID));
      c.rotate(Math.PI / 2);
      c.font = `${Math.round(PPY * 5.4)}px "Lavi Display",sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#FFD447';
      c.fillText('LAVI GAMES', 0, 0);
      c.restore();
    }
    c.save();
    c.translate(XX(GZ + 5), YY(MID));
    c.rotate(-Math.PI / 2);
    c.font = `${Math.round(PPY * 6.2)}px "Lavi Display",Lilita One,sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const nmz = String(name || 'END ZONE')
      .toUpperCase()
      .slice(0, 10);
    let fs = PPY * 6.2;
    c.font = `${fs}px "Lavi Display",sans-serif`;
    const mw = c.measureText(nmz).width;
    if (mw > FH * PPY * 0.86) {
      fs *= (FH * PPY * 0.86) / mw;
      c.font = `${fs}px "Lavi Display",sans-serif`;
    }
    c.lineWidth = fs * 0.12;
    c.lineJoin = 'round';
    c.strokeStyle = 'rgba(0,0,0,.25)';
    c.strokeText(nmz, 0, fs * 0.04);
    c.fillStyle = '#ffffff';
    c.fillText(nmz, 0, 0);
    c.restore();
    // lines
    c.fillStyle = 'rgba(255,255,255,.92)';
    for (let X = GZ2; X <= GZ + 10; X += 5) c.fillRect(XX(X) - 2, YY(0), 4, FH * PPY);
    for (let X = GZ2; X < GZ; X++) {
      if (X % 5 === 0) continue;
      for (const y of [1, 18.5, 34.8, 52.3]) c.fillRect(XX(X) - 1.5, YY(y) - 7, 3, 14);
    }
    c.fillRect(XX(GZ) - 4, YY(0), 8, FH * PPY);
    c.fillRect(XX(FX0), YY(0) - 5, w, 10);
    c.fillRect(XX(FX0), YY(FH) - 5, w, 10);
    c.fillRect(XX(GZ + 10) - 4, YY(0), 8, FH * PPY);
    c.fillRect(XX(GZ2) - 4, YY(0), 8, FH * PPY);
    c.fillRect(XX(GZ2 - 10) - 4, YY(0), 8, FH * PPY);
    // yard numbers, upright for the camera (near side) and upside down on the far side like a real field
    c.font = `${Math.round(PPY * 3.6)}px "Lavi Display",sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = 'rgba(255,255,255,.9)';
    for (let X = GZ - 10; X >= GZ2 + 10; X -= 10) {
      const yd = 50 - Math.abs(X - (GZ - 50));
      c.fillText(String(yd), XX(X), YY(FH - 9));
      c.save();
      c.translate(XX(X), YY(9));
      c.rotate(Math.PI);
      c.fillText(String(yd), 0, 0);
      c.restore();
    }
    // Lavi's paw on the 50
    {
      const x = XX(GZ - 50),
        y = YY(MID),
        u = PPY * 1.5,
        toe = (dx, dy, rx, ry, turn) => {
          c.beginPath();
          c.ellipse(x + dx * u, y + dy * u, rx * u, ry * u, turn, 0, 7);
          c.fill();
        };
      c.fillStyle = 'rgba(255,255,255,.5)';
      toe(0, 1.3, 2.3, 1.8, 0);
      toe(-2.6, -0.5, 0.85, 1.2, -0.45);
      toe(-0.95, -1.7, 0.9, 1.3, -0.12);
      toe(0.95, -1.7, 0.9, 1.3, 0.12);
      toe(2.6, -0.5, 0.85, 1.2, 0.45);
    }
    // line of scrimmage
    c.fillStyle = '#3b8cff';
    c.fillRect(XX(0) - 4, YY(0), 8, FH * PPY);
    // a soft dark edge outside the sidelines (the painted border)
    c.fillStyle = '#2a6f25';
    c.fillRect(0, 0, w, YY(0) - 5);
    c.fillRect(0, YY(FH) + 5, w, h - YY(FH) - 5);
    const t = new T.CanvasTexture(c0);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return { t, w: FX1 - FX0, h: FH + 2 * mg };
  }
  function grad3(T) {
    const gc = document.createElement('canvas');
    gc.width = 3;
    gc.height = 1;
    const gx = gc.getContext('2d');
    ['#8f84b8', '#d9d2ee', '#ffffff'].forEach((cc, i) => {
      gx.fillStyle = cc;
      gx.fillRect(i, 0, 1, 1);
    });
    const g = new T.CanvasTexture(gc);
    g.minFilter = g.magFilter = T.NearestFilter;
    g.generateMipmaps = false;
    return g;
  }
  /* built in small steps, so the phone never stands still */
  async function build(el, T) {
    const turn = SwingKit.inTurns();
    const cv = el.querySelector('canvas.qbc');
    const Rr = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    Rr.setPixelRatio(
      (e => {
        if (!e) return Math.min(1.5, devicePixelRatio || 1);
        const r = e.getBoundingClientRect();
        return Math.max(0.5, Math.min(1, (Math.max(r.width, r.height) * Math.min(2, devicePixelRatio || 1)) / 1920));
      })(document.getElementById('tvstage')),
    );
    Rr.setSize(1920, 1080, false);
    Rr.outputColorSpace = T.SRGBColorSpace;
    Rr.shadowMap.enabled = true;
    Rr.shadowMap.type = T.PCFSoftShadowMap;
    const scene = Object.assign(new T.Scene(), { __aw: 1 });
    scene.background = new T.Color('#9fd3ff');
    scene.fog = new T.Fog('#bfe3ff', 220, 380);
    await turn();
    const SCN1 = window.SceneryPainter ? SceneryPainter : null;
    if (SCN1) {
      SCN1.sky(T, scene, { r: 460, seed: 17, clouds: 10, hills: 1 });
      scene.fog.near = 320;
      scene.fog.far = 900;
    }
    const cam = new T.PerspectiveCamera(37, 16 / 9, 0.5, 500);
    scene.add(new T.HemisphereLight('#ffffff', '#5a7a4a', 1.25));
    const sun = new T.DirectionalLight('#fff1d6', 2.1);
    sun.position.set(-30, 70, 45);
    sun.castShadow = true;
    sun.shadow.mapSize.set(4096, 2048);
    if (document.getElementById('tvstage')) sun.shadow.mapSize.set(2048, 1024);
    Object.assign(sun.shadow.camera, { left: -80, right: 80, top: 50, bottom: -50, near: 10, far: 220 });
    sun.target.position.set(-15, 0, 0);
    scene.add(sun, sun.target);
    if (!L.onePhone) {
      try {
        window.finishLook && finishLook(T, Rr, scene, { ds: 3, hm: 1.04, env: 0.1, ao: 0.3 });
      } catch (e) {
        console.warn('gfin', e);
      }
    }
    const fill = new T.DirectionalLight('#c9c2ff', 0.55);
    fill.position.set(40, 30, -20);
    scene.add(fill);
    const grad = grad3(T),
      toon = (cc, o) => new T.MeshToonMaterial(Object.assign({ color: cc, gradientMap: grad }, o || {})),
      ink = cc => new T.MeshBasicMaterial({ color: cc || '#2a1a33', side: T.BackSide });
    const INK = ink(),
      outl = (m, k, mat) => {
        const o = new T.Mesh(m.geometry, mat || INK);
        o.scale.setScalar(k || 1.07);
        o.raycast = () => {};
        m.add(o);
        return m;
      };
    const mesh = (g, m, sh) => {
      const x = new T.Mesh(g, m);
      x.castShadow = sh !== false;
      return x;
    };
    await turn();
    // ground: the field and a wide grass apron
    const apron = new T.Mesh(
      new T.PlaneGeometry(500, 300),
      SCN1
        ? toon('#ffffff', {
            map: (() => {
              const c = document.createElement('canvas');
              c.width = c.height = 512;
              const x = c.getContext('2d');
              for (let i = 0; i < 8; i++) {
                x.fillStyle = i % 2 ? '#3f9434' : '#479d3a';
                x.fillRect(i * 64, 0, 64, 512);
              }
              SCN1.grain(x, 512, 512, 5200, ['rgba(20,80,20,.2)', 'rgba(190,240,130,.16)'], 5);
              const t = new T.CanvasTexture(c);
              t.colorSpace = T.SRGBColorSpace;
              t.wrapS = t.wrapT = T.RepeatWrapping;
              t.repeat.set(12.5, 10);
              t.anisotropy = 8;
              return t;
            })(),
          })
        : toon('#3f8f35'),
    );
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(-15, -0.05, 0);
    apron.receiveShadow = true;
    scene.add(apron);
    const fMat = new T.MeshLambertMaterial({ color: '#ffffff' }),
      fGeo = new T.PlaneGeometry(FX1 - FX0, FH + 8),
      field = new T.Mesh(fGeo, fMat);
    field.rotation.x = -Math.PI / 2;
    field.position.set((FX0 + FX1) / 2, 0, 0);
    field.receiveShadow = true;
    scene.add(field);
    await turn();
    // stands on the far side: stepped blocks, a rail, and a crowd that bobs
    const stands = new T.Group();
    scene.add(stands);
    for (let r = 0; r < 7; r++) {
      const st = mesh(new T.BoxGeometry(200, 1.6, 3.2), toon(r % 2 ? '#5a6278' : '#6a7390'));
      st.position.set(-15, 0.8 + r * 1.6, -MID - 9 - r * 3.2);
      st.receiveShadow = true;
      stands.add(st);
    }
    const wall = outl(mesh(new T.BoxGeometry(200, 2.2, 0.9), toon('#2b2f6b')), 1.0);
    wall.position.set(-15, 1.1, -MID - 6.4);
    stands.add(wall);
    {
      const ad = document.createElement('canvas');
      ad.width = 2730;
      ad.height = 28;
      const x = ad.getContext('2d');
      x.fillStyle = '#2b2f6b';
      x.fillRect(0, 0, 2730, 28);
      x.font = '22px "Lavi Display",sans-serif';
      x.textBaseline = 'middle';
      for (let i = 0; i < 11; i++) {
        x.fillStyle = ['#FFD447', '#ffffff', '#E875A5', '#42C99A'][i % 4];
        x.fillText('LAVI GAMES', 34 + i * 256, 15);
        x.fillStyle = '#ffffff';
        x.beginPath();
        x.arc(i * 256 + 18, 14, 4, 0, 7);
        x.fill();
      }
      const t = new T.CanvasTexture(ad);
      t.colorSpace = T.SRGBColorSpace;
      const pl = new T.Mesh(new T.PlaneGeometry(200, 2.0), new T.MeshBasicMaterial({ map: t, toneMapped: false }));
      pl.position.set(-15, 1.1, -MID - 5.93);
      stands.add(pl);
    }
    await turn();
    const NC = 1200,
      fanG = new T.CapsuleGeometry(0.55, 0.7, 4, 8),
      fan = SCN1 ? SCN1.fans(T, stands, NC).body : new T.InstancedMesh(fanG, toon('#ffffff'), NC);
    fan.castShadow = false;
    const FAN = [];
    {
      let s = 5;
      const R = () => (s = (s * 9301 + 49297) % 233280) / 233280;
      const pal = ['#E8414B', '#FFD447', '#3b8cff', '#ffffff', '#E875A5', '#42C99A', '#7a5cff', '#ff9a3c'],
        col = new T.Color();
      for (let i = 0; i < NC; i++) {
        const r = Math.floor(R() * 7),
          x = -113 + R() * 196;
        FAN.push({ x, y: 2.6 + r * 1.6, z: -MID - 9 - r * 3.2 + (R() - 0.5), ph: R() * 6, a: 0.1 + R() * 0.25 });
        fan.setColorAt(i, col.set(pal[Math.floor(R() * pal.length)]));
      }
    }
    await turn();
    if (!SCN1) stands.add(fan);
    else {
      /* a proper grandstand: seats, a back wall with a roof, stairs, and trees behind it */
      const seatM = toon('#4a5fa8'),
        pale = toon('#e6ebf6'),
        steel = toon('#8e99b5'),
        BZ = -MID - 9,
        ZB = BZ - 6 * 3.2 - 2.2;
      for (let r = 0; r < 7; r++) {
        const b = mesh(new T.BoxGeometry(200, 0.9, 0.35), seatM, false);
        b.position.set(-15, 1.6 + r * 1.6 + 0.75, BZ - r * 3.2 - 1.2);
        stands.add(b);
      }
      for (let i = 0; i < 9; i++)
        for (let r = 0; r < 7; r++) {
          const b = mesh(new T.BoxGeometry(2.2, 0.14, 3.2), pale, false);
          b.position.set(-103 + i * 22, 1.66 + r * 1.6, BZ - r * 3.2);
          stands.add(b);
        }
      const bw = mesh(new T.BoxGeometry(202, 21, 1), toon('#3a4684'));
      bw.position.set(-15, 10.5, ZB);
      stands.add(bw);
      const rf = mesh(new T.BoxGeometry(206, 0.9, 13), pale);
      rf.position.set(-15, 21.3, ZB + 5.6);
      rf.rotation.x = -0.07;
      stands.add(rf);
      const rt = mesh(new T.BoxGeometry(206, 1.5, 0.5), toon('#f2559a'));
      rt.position.set(-15, 20.9, ZB + 12.2);
      stands.add(rt);
      for (let i = 0; i < 10; i++) {
        const p = mesh(new T.CylinderGeometry(0.28, 0.28, 21, 8), steel);
        p.position.set(-114 + i * 22, 10.5, ZB + 1);
        stands.add(p);
      }
      for (const sx of [-116, 86]) {
        const e = mesh(new T.BoxGeometry(1, 9, 24), steel);
        e.position.set(sx, 4.5, BZ - 9);
        stands.add(e);
      }
      for (let i = 0; i < NC; i++) {
        const f = FAN[i],
          k = Math.round((f.x + 103) / 22),
          d = f.x + 103 - k * 22;
        if (k >= 0 && k < 9 && Math.abs(d) < 1.7) f.x += d < 0 ? -1.7 : 1.7;
      }
      const Q = SCN1.rng(14),
        tr = [];
      for (let i = 0; i < 64; i++)
        tr.push({
          x: -190 + i * 5.6 + Q() * 3,
          z: ZB - 9 - Q() * 34,
          h: 11 + Q() * 7,
          k: i % 4 === 1 ? 2 : i % 6 === 2 ? 1 : 0,
        });
      for (const s of [-1, 1])
        for (let i = 0; i < 14; i++)
          tr.push({ x: -15 + s * (118 + Q() * 60), z: -48 + i * 6 + Q() * 4, h: 13 + Q() * 9, k: i % 3 === 1 ? 2 : 0 });
      await turn();
      SCN1.trees(T, scene, tr, { near: 1 }).forEach(m => {
        m.castShadow = false;
      });
    }
    await turn();
    // goal posts at the back of the end zone
    {
      const gp = toon('#FFD447'),
        g = new T.Group();
      const p = (a, b, r) => {
        const d = new T.Vector3().subVectors(b, a),
          m = mesh(new T.CylinderGeometry(r, r, d.length(), 12), gp);
        m.position.copy(a).addScaledVector(d, 0.5);
        m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize());
        outl(m, 1.18);
        g.add(m);
      };
      const X = GZ + 10.6,
        V3 = (x, y, z) => new T.Vector3(x, y, z);
      p(V3(X + 1.5, 0, 0), V3(X + 1.5, 4, 0), 0.35);
      p(V3(X + 1.5, 4, 0), V3(X, 4.6, 0), 0.3);
      p(V3(X, 4.6, -3.1), V3(X, 4.6, 3.1), 0.3);
      p(V3(X, 4.6, -3.1), V3(X, 13, -3.1), 0.22);
      p(V3(X, 4.6, 3.1), V3(X, 13, 3.1), 0.22);
      {
        const Y = GZ2 - 10.6;
        p(V3(Y - 1.5, 0, 0), V3(Y - 1.5, 4, 0), 0.35);
        p(V3(Y - 1.5, 4, 0), V3(Y, 4.6, 0), 0.3);
        p(V3(Y, 4.6, -3.1), V3(Y, 4.6, 3.1), 0.3);
        p(V3(Y, 4.6, -3.1), V3(Y, 13, -3.1), 0.22);
        p(V3(Y, 4.6, 3.1), V3(Y, 13, 3.1), 0.22);
      }
      scene.add(g);
    }
    await turn();
    // pylons at the corners of the end zone
    for (const x of [GZ, GZ + 10, GZ2, GZ2 - 10])
      for (const z of [-MID, MID]) {
        const py = outl(mesh(new T.BoxGeometry(0.7, 1.4, 0.7), toon('#ff8a1f')), 1.12);
        py.position.set(x, 0.7, z);
        scene.add(py);
      }
    // players
    const geo = {
      leg: new T.CapsuleGeometry(0.3, 0.85, 4, 10),
      arm: new T.CapsuleGeometry(0.24, 0.75, 4, 10),
      body: new T.CapsuleGeometry(0.62, 0.55, 6, 14),
      pad: new T.SphereGeometry(0.78, 18, 12),
      head: new T.SphereGeometry(0.62, 20, 14),
      mask: new T.TorusGeometry(0.42, 0.07, 6, 16, Math.PI),
      shoe: new T.SphereGeometry(0.3, 10, 8),
    };
    const matC = new Map(),
      mc = cc => {
        let m = matC.get(cc);
        if (!m) {
          m = toon(cc);
          matC.set(cc, m);
        }
        return m;
      };
    function player(jersey, helmet, pants, stripe) {
      const g = new T.Group(),
        b = new T.Group();
      g.add(b);
      const legs = [-1, 1].map(sd => {
        const pv = new T.Group();
        pv.position.set(0, 1.45, sd * 0.33);
        const l = outl(mesh(geo.leg, mc(pants)), 1.1);
        l.position.y = -0.62;
        pv.add(l);
        const sh = outl(mesh(geo.shoe, mc('#222634')), 1.12);
        sh.scale.set(1.3, 0.7, 1);
        sh.position.set(0.12, -1.2, 0);
        pv.add(sh);
        b.add(pv);
        return pv;
      });
      const up = new T.Group();
      up.position.y = 1.45;
      b.add(up);
      const torso = outl(mesh(geo.body, mc(jersey)), 1.07);
      torso.position.y = 0.8;
      torso.scale.set(1, 1, 0.82);
      up.add(torso);
      const pads = outl(mesh(geo.pad, mc(jersey)), 1.06);
      pads.scale.set(0.85, 0.55, 1.18);
      pads.position.y = 1.4;
      up.add(pads);
      const arms = [-1, 1].map(sd => {
        const pv = new T.Group();
        pv.position.set(0, 1.4, sd * 0.85);
        const a = outl(mesh(geo.arm, mc(jersey)), 1.1);
        a.position.y = -0.5;
        pv.add(a);
        up.add(pv);
        return pv;
      });
      const head = outl(mesh(geo.head, mc(helmet)), 1.07);
      head.position.y = 2.1;
      up.add(head);
      const st = mesh(new T.TorusGeometry(0.62, 0.09, 6, 20, Math.PI), mc(stripe || '#ffffff'));
      st.rotation.set(0, Math.PI / 2, 0);
      st.position.y = 2.1;
      up.add(st);
      const mk = mesh(geo.mask, mc('#e9ecf2'));
      mk.rotation.set(0, Math.PI / 2, Math.PI / 2);
      mk.position.set(0.5, 2.0, 0);
      up.add(mk);
      g.userData = { b, up, legs, arms };
      scene.add(g);
      return g;
    }
    const ball = new T.Group();
    {
      const fb = outl(mesh(new T.SphereGeometry(0.5, 18, 12), toon('#8a4a1f', { emissive: '#2a0f00' })), 1.12);
      fb.scale.set(1.25, 0.78, 0.78);
      ball.add(fb);
      const lace = mesh(new T.BoxGeometry(0.5, 0.06, 0.1), mc('#ffffff'));
      lace.position.set(0, 0.4, 0);
      fb.add(lace);
      for (const s2 of [-0.18, 0, 0.18]) {
        const l2 = mesh(new T.BoxGeometry(0.05, 0.06, 0.26), mc('#ffffff'));
        l2.position.set(s2, 0.41, 0);
        fb.add(l2);
      }
      ball.userData.fb = fb;
    }
    scene.add(ball);
    const shadowM = new T.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.25, depthWrite: false }),
      bshadow = new T.Mesh(new T.CircleGeometry(0.6, 20), shadowM);
    bshadow.rotation.x = -Math.PI / 2;
    bshadow.position.y = 0.03;
    scene.add(bshadow);
    const ret = new T.Group();
    {
      const rm = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95, depthWrite: false });
      const r1 = new T.Mesh(new T.RingGeometry(1.25, 1.65, 40), rm);
      r1.rotation.x = -Math.PI / 2;
      ret.add(r1);
      const r2 = new T.Mesh(new T.RingGeometry(0.0, 0.38, 20), rm);
      r2.rotation.x = -Math.PI / 2;
      ret.add(r2);
      ret.position.y = 0.06;
      ret.userData.m = rm;
    }
    scene.add(ret);
    const ghost = ret.clone();
    ghost.children.forEach(m => {
      m.material = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false });
    });
    scene.add(ghost);
    const dots = [];
    {
      const dm = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 });
      for (let i = 0; i < 16; i++) {
        const d = new T.Mesh(new T.SphereGeometry(0.2, 8, 6), dm);
        scene.add(d);
        dots.push(d);
      }
    }
    await turn();
    // confetti for touchdowns
    const CF = 160,
      cfm = new T.InstancedMesh(
        new T.PlaneGeometry(0.5, 0.3),
        new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false }),
        CF,
      );
    cfm.visible = false;
    {
      const col = new T.Color(),
        pal = ['#FFD447', '#E875A5', '#42C99A', '#3b8cff', '#ffffff'];
      for (let i = 0; i < CF; i++) cfm.setColorAt(i, col.set(pal[i % pal.length]));
    }
    scene.add(cfm);
    return {
      T,
      R: Rr,
      scene,
      cam,
      field,
      fMat,
      player,
      ball,
      bshadow,
      ret,
      ghost,
      dots,
      fan,
      FAN,
      cfm,
      CF,
      cfP: [],
      mc,
      ppl: null,
      key: null,
      camX: -15,
      figs: SwingKit.figs((window.fieldWorld = { T, scene })),
      m4: new T.Matrix4(),
      q: new T.Quaternion(),
      v: new T.Vector3(),
      sc: new T.Vector3(1, 1, 1),
    };
  }

  // QB Toss: the players
  function cast(G, S0) {
    // (re)build the players for a new quarterback
    if (G.ppl) for (const g of G.ppl.all) G.scene.remove(g);
    const col = colOf(S0, W.s),
      drk = mix(col, '#000000', 0.35);
    const off = () => G.player(col, col, '#f2f2f2', '#ffffff'),
      def = () => G.player('#2f3440', '#3a3f4b', '#c9ced4', '#E8C547');
    const P = { ol: W.ol.map(off), dl: W.dl.map(def), wr: W.wr.map(off), db: W.db.map(def), saf: def(), qb: null };
    P.all = [...P.ol, ...P.dl, ...P.wr, ...P.db, P.saf];
    if (!G.figs) {
      P.qb = off();
      P.all.push(P.qb);
    }
    G.ppl = P;
    G.key = W.kid + '|' + col;
    const ft = fieldTex(G.T, col, (S0.names || {})[W.s]);
    if (G.fMat.map) G.fMat.map.dispose();
    G.fMat.map = ft.t;
    G.fMat.needsUpdate = true;
    void drk;
  }
  function pose(g, q, mode, face, t, ph) {
    const u = g.userData,
      run = mode === 'run',
      fr = t * 11 + (ph || 0);
    u.mode = mode;
    g.position.set(q.x, 0, q.y - MID);
    g.rotation.set(0, 0, 0);
    u.b.position.y = 0;
    u.b.rotation.set(0, 0, 0);
    u.up.rotation.set(0, 0, 0);
    u.arms[0].rotation.set(0, 0, 0);
    u.arms[1].rotation.set(0, 0, 0);
    let yaw = face;
    if (run && Math.abs(q.vx) + Math.abs(q.vy) > 0.4) yaw = Math.atan2(-(q.vy || 0), q.vx || 0);
    g.rotation.y = yaw;
    const sw = run ? Math.sin(fr) * 0.8 : 0;
    u.legs[0].rotation.z = sw;
    u.legs[1].rotation.z = -sw;
    u.arms[0].rotation.z = -sw * 0.8;
    u.arms[1].rotation.z = sw * 0.8;
    if (run) u.b.position.y = Math.abs(Math.cos(fr)) * 0.22;
    if (mode === 'cr') {
      u.up.rotation.z = -0.75;
      u.b.position.y = -0.28;
      u.legs[0].rotation.z = 0.35;
      u.legs[1].rotation.z = -0.15;
      u.arms[0].rotation.z = u.arms[1].rotation.z = 0.55;
    }
    if (mode === 'dn') {
      g.rotation.set(0, yaw, 0);
      u.b.rotation.z = -Math.PI / 2 + 0.1;
      u.b.position.y = 0.6;
    }
    if (mode === 'up') {
      u.arms[0].rotation.x = -2.6;
      u.arms[1].rotation.x = 2.6;
      u.b.position.y = Math.abs(Math.sin(t * 7)) * 0.9;
    }
  }
  /* everyone on the field is one of our characters (made in the same maker as yours), in team kit */
  const QBP_HB = [0, 2, 4, 5, 6];
  function qbBotChar(key) {
    let base = {};
    try {
      base = window.CH && window.CH.get ? window.CH.get('p3') : {};
    } catch (error) {
      report(error);
    }
    let h = 2166136261;
    for (const ch of String(key)) {
      h ^= ch.charCodeAt(0);
      h = Math.imul(h, 16777619) >>> 0;
    }
    const r = n => {
      h ^= h << 13;
      h >>>= 0;
      h ^= h >>> 17;
      h ^= h << 5;
      h >>>= 0;
      return h % n;
    };
    return Object.assign({}, base, {
      skin: r(10),
      hb: QBP_HB[r(5)],
      hf: r(12),
      hc: r(11),
      eye: r(8),
      ec: r(5),
      nose: r(6),
      mouth: r(8),
      brow: r(6),
      lash: r(2),
      freck: r(4) === 0 ? 1 : 0,
      c3: null,
      wear: [],
    });
  }
  function qbPeople(G, S0, H) {
    const GN = window.GamePlayers3d;
    if (!GN || !GN.ready || !G.figs) {
      if (G.qbpOn) {
        G.ppl.all.forEach(g => (g.visible = true));
        G.qbpOn = 0;
      }
      return;
    }
    const col = colOf(S0, W.s),
      P = G.ppl,
      W3 = G.figW || (G.figW = { T: G.T, scene: G.scene, cam: G.cam, Rf: G.R });
    const KO = {
      shirt: col,
      shorts: '#f2f2f2',
      socks: '#f2f2f2',
      boots: '#1b1b1f',
      numCol: '#ffffff',
      helmet: col,
      mask: '#e9e9ee',
      stripe: '#ffffff',
      knee: 1,
      pads: 1,
      side: col,
      stripes: 1,
      trim: '#FFFFFF',
    };
    const KD = {
      shirt: '#2f3440',
      shorts: '#c9ced4',
      socks: '#2f3440',
      boots: '#1b1b1f',
      numCol: '#E8C547',
      helmet: '#3a3f4b',
      mask: '#e9e9ee',
      stripe: '#E8C547',
      knee: 1,
      pads: 1,
      side: '#E8C547',
      stripes: 1,
      trim: '#E8C547',
    };
    const td = W.res && W.res.pts >= 50;
    const one = (g, key, kit, num, d) => {
      const u = g.userData,
        m = u.mode || 'st';
      let mood = m === 'run' ? 'walk' : m === 'up' ? 'win' : 'idle';
      if (td && kit === KO && m !== 'dn') mood = 'cheer';
      let o = null;
      try {
        o = GN.fig(W3, key, mood, {
          h: H,
          yaw: g.rotation.y + Math.PI / 2,
          kit: Object.assign({ num }, kit),
          char: qbBotChar(key),
        });
      } catch (error) {
        report(error);
      }
      if (!o) {
        g.visible = true;
        return;
      }
      g.visible = false;
      o.visible = true;
      o.rotation.order = 'YXZ';
      const dn = m === 'dn',
        cr = m === 'cr';
      o.position.set(g.position.x, dn ? 0.5 : cr ? -0.15 : 0, g.position.z);
      o.rotation.x = dn ? 1.35 : cr ? 0.3 : 0;
      const r = GN.rec(W3, key);
      if (r && r.p && r.p.mixer) {
        r.p.mixer.timeScale = m === 'run' ? 1.9 : 1;
        if (!r.__ofs) {
          r.__ofs = 1;
          try {
            r.p.mixer.update(d * 0.7);
          } catch (error) {
            report(error);
          }
        }
      }
      return key;
    };
    const keep = [W.s];
    P.ol.forEach((g, i) => keep.push(one(g, 'qo' + i, KO, [72, 65, 55, 61, 77][i % 5], i)));
    P.wr.forEach((g, i) => keep.push(one(g, 'qw' + i, KO, [11, 84, 19][i % 3], i + 5)));
    P.dl.forEach((g, i) => keep.push(one(g, 'qd' + i, KD, [93, 99, 90, 97][i % 4], i + 8)));
    P.db.forEach((g, i) => keep.push(one(g, 'qc' + i, KD, [24, 21, 31][i % 3], i + 12)));
    keep.push(one(P.saf, 'qs', KD, 32, 15));
    G.figs.hideAll(keep.filter(Boolean));
    G.qbpOn = 1;
  }

  // QB Toss: the arms and hands of the quarterback
  /* real moves for everyone on the field */
  const QM = { st: {} };
  function qmAim(T, r, b, c, dl) {
    const B = r.p.bones,
      b0 = B[b],
      c0 = B[c];
    if (!b0 || !c0) return;
    const qW = r.wrap.getWorldQuaternion(new T.Quaternion()),
      d = dl.clone().applyQuaternion(qW).normalize();
    b0.updateMatrixWorld(true);
    const pb = b0.getWorldPosition(new T.Vector3()),
      pc = c0.getWorldPosition(new T.Vector3()),
      now = pc.sub(pb).normalize();
    const qw = new T.Quaternion().setFromUnitVectors(now, d),
      bw = b0.getWorldQuaternion(new T.Quaternion()),
      pw = b0.parent.getWorldQuaternion(new T.Quaternion());
    b0.quaternion.copy(pw.invert().multiply(qw.multiply(bw)));
    b0.updateMatrixWorld(true);
  }
  function qmArms(T, r, kind, k) {
    /* reach = both hands up and out for the ball; wrap = arms forward round the runner; tuck = ball in the right arm */
    if (!r || !r.p || !r.p.bones || k <= 0) return;
    const V = (x, y, z) => new T.Vector3(x, y, z);
    if (kind === 'reach')
      for (const sd of ['L', 'R']) {
        const sx = sd === 'L' ? 1 : -1;
        qmAim(
          T,
          r,
          'upper_arm' + sd,
          'forearm' + sd,
          V(sx * 0.25, 0.35 + 0.5 * k, 1).lerp(V(sx * 0.7, -1, 0.1), 1 - k),
        );
        qmAim(T, r, 'forearm' + sd, 'hand' + sd, V(sx * 0.1, 0.55 * k, 1));
      }
    if (kind === 'wrap')
      for (const sd of ['L', 'R']) {
        const sx = sd === 'L' ? 1 : -1;
        qmAim(T, r, 'upper_arm' + sd, 'forearm' + sd, V(sx * 0.45, -0.1, 1));
        qmAim(T, r, 'forearm' + sd, 'hand' + sd, V(-sx * 0.7, -0.1, 0.7));
      }
    if (kind === 'tuck') {
      qmAim(T, r, 'upper_armR', 'forearmR', V(-0.1, -1, 0.28));
      qmAim(T, r, 'forearmR', 'handR', V(0.62, 0.28, 0.75));
    } // cradle
  }

  function qbHold(G) {
    /* the ball in their hands */
    const T = G.T,
      GN = window.GamePlayers3d,
      BL = G.ball,
      B = W.ball;
    if (!GN || !QM.W3 || !BL) return;
    BL.rotation.x = 0;
    BL.rotation.z = 0;
    const V = () => new T.Vector3(),
      hand = (r, sd) => {
        const Bn = r && r.p && r.p.bones;
        if (!Bn || !Bn['hand' + sd]) return null;
        const h = Bn['hand' + sd].getWorldPosition(V()),
          f = Bn['forearm' + sd] ? Bn['forearm' + sd].getWorldPosition(V()) : null;
        return f ? h.clone().addScaledVector(h.clone().sub(f).normalize(), 0.28) : h;
      };
    const recW = q => {
      const i = W.wr.indexOf(q);
      return i < 0 ? null : GN.rec(QM.W3, 'qw' + i);
    };
    let p = null,
      aim = null;
    QM.hs = QM.hs || 1;
    if (W.car && BL.visible) {
      const r = recW(W.car);
      if (r) {
        r.wrap.updateMatrixWorld(true);
        const since = W.t - W.caughtAt,
          hr = hand(r, 'R'),
          hl = hand(r, 'L');
        if (hr) {
          const Bn = r.p.bones,
            el = Bn.forearmR && Bn.forearmR.getWorldPosition(V()),
            hw = Bn.handR.getWorldPosition(V()),
            tk = el
              ? el
                  .clone()
                  .lerp(hw, 0.62)
                  .add(V().set(0, 0.12, 0))
              : hr;
          p = tk;
          if (hl && since < 0.35)
            p = hl
              .clone()
              .add(hr)
              .multiplyScalar(0.5)
              .lerp(tk, Math.max(0, (since - 0.1) / 0.25));
          aim = Bn.forearmR;
        }
      }
    } else if (W.hiked && !B && !W.res && BL.visible && window.fieldWorld) {
      const r = GN.rec(window.fieldWorld, W.s);
      if (r && r.wrap.visible !== false && r.p && r.p.bones) {
        r.wrap.updateMatrixWorld(true);
        const V3 = (x, y, z) => new T.Vector3(x, y, z);
        if (!QM.qbAct) {
          qmAim(T, r, 'upper_armR', 'forearmR', V3(-0.8, 0.1, -0.3));
          qmAim(T, r, 'forearmR', 'handR', V3(-0.1, 1, -0.12));
        } // ball cocked up by the ear
        p = hand(r, 'R');
        if (p) {
          const q = r.wrap.getWorldQuaternion(new T.Quaternion());
          p.add(V3(0, 0.1, 0.1).applyQuaternion(q));
          BL.quaternion.copy(q);
          BL.rotateY(-Math.PI / 2);
          QM.rel = p.clone();
        }
      }
    } else if (B && !W.car && BL.visible) {
      const e = Math.min(1, B.t / B.dur);
      if (QM.rel && B.t < 0.14) p = QM.rel.clone().lerp(BL.position, B.t / 0.14);
      let tgt = null,
        bd = 1e9;
      for (const q of W.wr) {
        const dd = Math.hypot(q.x - B.tx, q.y - B.ty);
        if (dd < bd) {
          bd = dd;
          tgt = q;
        }
      }
      if (tgt && e > 0.82 && bd < 6) {
        const r = recW(tgt);
        if (r) {
          r.wrap.updateMatrixWorld(true);
          const hr = hand(r, 'R'),
            hl = hand(r, 'L');
          if (hr && hl) {
            const m = hr.add(hl).multiplyScalar(0.5);
            p = (p || BL.position.clone()).lerp(m, Math.min(1, (e - 0.82) / 0.18));
          }
        }
      }
    }
    if (W.ball == null) QM.relKid = W.kid;
    else if (QM.relKid !== W.kid) QM.rel = null;
    if (!p) {
      BL.scale.setScalar(1);
      return;
    }
    BL.position.copy(p);
    const held = !B || W.car;
    BL.scale.setScalar(held ? 0.72 : 0.85);
    if (held && aim && W.car) {
      const fb = BL.userData.fb,
        q = aim.getWorldQuaternion(new T.Quaternion());
      BL.quaternion.copy(q);
      BL.rotateZ(Math.PI / 2);
      if (fb) fb.rotation.x = 0;
    }
    if (G.bshadow) {
      G.bshadow.position.set(p.x, 0.03, p.z);
      const k = Math.max(0.35, 1 - p.y / 16);
      G.bshadow.scale.setScalar(k * 0.8);
    }
  }

  // QB Toss: how the players move
  function qbPeople2(G, S0, H, now) {
    const GN = window.GamePlayers3d;
    if (!GN || !GN.ready || !G.figs) return false;
    const col = colOf(S0, W.s),
      P = G.ppl,
      W3 = G.figW || (G.figW = { T: G.T, scene: G.scene, cam: G.cam, Rf: G.R });
    const KO = {
      shirt: col,
      shorts: '#f2f2f2',
      socks: '#f2f2f2',
      boots: '#1b1b1f',
      numCol: '#ffffff',
      helmet: col,
      mask: '#e9e9ee',
      stripe: '#ffffff',
      knee: 1,
      pads: 1,
      side: col,
      stripes: 1,
      trim: '#FFFFFF',
    };
    const KD = {
      shirt: '#2f3440',
      shorts: '#c9ced4',
      socks: '#2f3440',
      boots: '#1b1b1f',
      numCol: '#E8C547',
      helmet: '#3a3f4b',
      mask: '#e9e9ee',
      stripe: '#E8C547',
      knee: 1,
      pads: 1,
      side: '#E8C547',
      stripes: 1,
      trim: '#E8C547',
    };
    if (QM.kid !== W.kid) {
      QM.kid = W.kid;
      QM.st = {};
      QM.tk = null;
      QM.qbAct = 0;
    }
    const td = W.res && W.res.pts >= 50,
      stop = W.res && !td && !W.sacked && !W.car,
      B = W.ball,
      t = now / 1000;
    const rp = W.res ? W.t - W.res.t : 0,
      setT = !W.hiked,
      arms = [];
    // who made the tackle (the nearest chaser when the carrier went down)
    if (W.downAt != null && W.car && !QM.tk) {
      let bd = 1e9;
      [...W.db, W.saf].forEach((d, i) => {
        const dd = Math.hypot(d.x - W.car.x, d.y - W.car.y);
        if (dd < bd) {
          bd = dd;
          QM.tk = d;
        }
      });
    }
    // the receiver the ball is going to (nearest to where it lands)
    let tgt = null;
    if (B && !B.done && !W.res) {
      let bd = 1e9;
      for (const q of W.wr) {
        const dd = Math.hypot(q.x - B.tx, q.y - B.ty);
        if (dd < bd) {
          bd = dd;
          tgt = q;
        }
      }
    }
    let b1 = 1; // one new full player per picture
    const one = (g, q, key, kit, num, d, side) => {
      if (!(W3.figures3D && W3.figures3D[key]) && b1-- <= 0) {
        g.visible = true;
        return null;
      }
      const moving = Math.abs(q.vx || 0) + Math.abs(q.vy || 0) > 0.5 && W.hiked && !(W.res && rp > 0.4);
      let mood = 'happy',
        lean = 0,
        dy = 0,
        ts = 1,
        act = null,
        dx = 0,
        yawAdd = 0;
      if (setT) {
        mood = 'guard';
        lean = side === 'line' ? 0.55 : 0.35;
        dy = side === 'line' ? -0.55 : -0.3;
      } else if (side === 'line' && !W.res) {
        mood = 'guard';
        lean = 0.38;
        dy = -0.25;
        dx = Math.sin(t * 9 + d) * 0.12;
      } else if (moving) {
        mood = 'walk';
        ts = 2.3;
        lean = 0.22;
        dy = Math.abs(Math.sin(t * 14.5 + d)) * 0.28;
      } else if (side === 'def' && W.hiked && !W.res) {
        mood = 'guard';
        lean = 0.3;
        dy = -0.2;
      }
      if (W.car === q && W.res && !td && W.downAt != null) act = 'down';
      else if (QM.tk === q && W.downAt != null && rp < 2.2) {
        mood = 'guard';
        lean = 0.55 * Math.min(1, rp / 0.2);
        arms.push([key, 'wrap', 1]);
      }
      if (td) {
        if (W.car === q) mood = 'win';
        else if (kit === KO) mood = rp > 0.3 + d * 0.05 ? 'cheer' : mood;
        else if (rp > 0.6) mood = 'sad';
      }
      if (W.sacked && kit === KD && side === 'line') mood = rp > 0.1 ? 'win' : mood;
      if (stop && rp > 0.3) {
        if (kit === KD) mood = 'cheer';
        else mood = 'sad';
      }
      if (tgt === q && B) {
        const left = B.dur - B.t;
        if (left < 0.45) arms.push([key, 'reach', Math.min(1, (0.45 - left) / 0.3)]);
      }
      if (W.car === q && !W.res) {
        const since = W.t - W.caughtAt;
        arms.push([key, since < 0.25 ? 'reach' : 'tuck', since < 0.25 ? 1 - since / 0.25 : 1]);
      }
      const st = QM.st[key] || (QM.st[key] = {});
      let o = null,
        yaw = g.rotation.y + Math.PI / 2 + yawAdd;
      {
        const n = performance.now(),
          dt = st.ny == null ? 0 : Math.min(0.1, (n - st.ny) / 1000);
        if (st.yw == null) st.yw = yaw;
        else {
          let e = (yaw - st.yw) % (Math.PI * 2);
          if (e > Math.PI) e -= Math.PI * 2;
          if (e < -Math.PI) e += Math.PI * 2;
          st.yw += e * (1 - Math.exp(-11 * dt));
        }
        st.ny = n;
        yaw = st.yw;
        if (side === 'line') {
          if (st.px == null || Math.hypot(g.position.x - st.px, g.position.z - st.pz) > 5) {
            st.px = g.position.x;
            st.pz = g.position.z;
          } else {
            const k = 1 - Math.exp(-14 * dt);
            st.px += (g.position.x - st.px) * k;
            st.pz += (g.position.z - st.pz) * k;
            g.position.x = st.px;
            g.position.z = st.pz;
          }
        }
      }
      if (mood !== st.mood || !st.o) {
        st.mood = mood;
        try {
          o = GN.fig(W3, key, mood, { h: H, yaw, kit: Object.assign({ num }, kit), char: qbBotChar(key) });
        } catch (error) {
          report(error);
        }
        st.o = o;
      } else o = st.o;
      if (!o) {
        g.visible = true;
        return null;
      }
      g.visible = false;
      o.visible = true;
      o.rotation.order = 'YXZ';
      const r = GN.rec(W3, key);
      if (r) {
        r.yaw = yaw;
        for (const m of (r.p && r.p.hairM) || []) m.visible = false;
      } // hair loads late: keep it under the helmet
      if (act && st.act !== act) {
        st.act = act;
        try {
          GN.act(W3, key, act, { then: 'stay' });
        } catch (error) {
          report(error);
        }
      }
      if (!act && st.act) {
        st.act = null;
        if (r) {
          r.act = null;
          r.p.play(
            { happy: 'idle', walk: 'walk', guard: 'guard', win: 'celebrate', cheer: 'cheer', sad: 'sulk' }[mood] ||
              'idle',
          );
        }
      }
      const fx = Math.cos(g.rotation.y),
        fz = -Math.sin(g.rotation.y);
      {
        const n9 = performance.now(),
          k9 =
            st.n9 == null || Math.hypot(g.position.x - st.x9, g.position.z - st.z9) > 3
              ? 1
              : 1 - Math.exp(-13 * Math.min(0.1, (n9 - st.n9) / 1000)),
          l9 = act ? 0 : lean;
        st.n9 = n9;
        st.x9 = g.position.x;
        st.z9 = g.position.z;
        st.l9 = (st.l9 || 0) + (l9 - (st.l9 || 0)) * k9;
        st.d9 = (st.d9 || 0) + (dy - (st.d9 || 0)) * k9;
      }
      o.position.set(g.position.x + dx * fx, st.d9, g.position.z + dx * fz);
      o.rotation.x = st.l9;
      if (r && r.p && r.p.mixer) {
        r.p.mixer.timeScale = ts;
        if (!r.__ofs) {
          r.__ofs = 1;
          try {
            r.p.mixer.update(d * 0.7);
          } catch (error) {
            report(error);
          }
        }
      }
      return key;
    };
    // the line gives ground as the rush comes: each blocker stays in front of the rusher he has
    if (W.hiked && !W.res)
      W.ol.forEach((q, i) => {
        const dl = W.dl.reduce((a, b) => (Math.abs(b.y - q.y) < Math.abs(a.y - q.y) ? b : a));
        const g = P.ol[i];
        g.position.x = Math.min(q.x, dl.x - 1.25);
      });
    const keep = [W.s];
    P.ol.forEach((g, i) => keep.push(one(g, W.ol[i], 'qo' + i, KO, [72, 65, 55, 61, 77][i % 5], i, 'line')));
    P.wr.forEach((g, i) => keep.push(one(g, W.wr[i], 'qw' + i, KO, [11, 84, 19][i % 3], i + 5, 'wr')));
    P.dl.forEach((g, i) => keep.push(one(g, W.dl[i], 'qd' + i, KD, [93, 99, 90, 97][i % 4], i + 8, 'line')));
    P.db.forEach((g, i) => keep.push(one(g, W.db[i], 'qc' + i, KD, [24, 21, 31][i % 3], i + 12, 'def')));
    keep.push(one(P.saf, W.saf, 'qs', KD, 32, 15, 'def'));
    G.figs.hideAll(keep.filter(Boolean));
    G.qbpOn = 1;
    QM.arms = arms;
    QM.W3 = W3;
    return true;
  }
  const qbKit = col => ({
    shirt: col,
    shorts: '#f2f2f2',
    socks: '#f2f2f2',
    boots: '#1b1b1f',
    num: 1,
    numCol: '#ffffff',
    knee: 1,
    pads: 1,
    side: col,
    stripes: 1,
    trim: '#FFFFFF',
  });
  function qbQB(G, S0) {
    /* your QB: set, ball cocked after the snap, the throw clip, knocked down on a sack */
    const GN = window.GamePlayers3d,
      FW = window.fieldWorld;
    if (!GN || !GN.ready || !FW || !G.figs) return false;
    const td = W.res && W.res.pts >= 50,
      bad = W.res && !W.res.pts && !W.sacked;
    let mood = td ? 'cheer' : bad ? 'pout' : W.hiked && !W.ball && !W.res ? 'darthold' : 'happy';
    const yaw = W.res && !W.sacked && W.t - W.res.t > 0.5 ? 0 : Math.PI / 2;
    if (
      mood !== QM.qbm ||
      !QM.qbo ||
      QM.qbo.isSprite /* the flat picture stayed until the snap */ ||
      !GN.rec(FW, W.s)
    ) {
      // 3D as soon as it is loaded
      QM.qbm = mood;
      let g9 = null;
      try {
        g9 = GN.fig(FW, W.s, mood, { h: 6.2, yaw, kit: qbKit(colOf(S0, W.s)) });
      } catch (error) {
        report(error);
      }
      QM.qbo = g9 || G.figs.setFig(W.s, mood, { h: 6.2, yaw });
    } // straight from the 3D characters, also when they load after this game
    const sp = QM.qbo;
    if (!sp) return false;
    G.figs.hideAll(sp.isSprite ? [W.s] : []);
    GN.hideAll(FW, [W.s]);
    sp.visible = true;
    sp.position.set(W.qb.x - 0.4, 0, W.qb.y - MID);
    sp.rotation.order = 'YXZ';
    sp.rotation.x = 0;
    sp.rotation.z = 0;
    const r = GN.rec(FW, W.s);
    if (!r) return true;
    r.yaw = yaw;
    if (W.ball && QM.qbAct !== 'throw' && !W.res) {
      QM.qbAct = 'throw';
      GN.act(FW, W.s, 'throw', { yaw: Math.PI / 2, then: 'idle' });
      try {
        const r2 = GN.rec(FW, W.s);
        if (r2 && r2.p && r2.p.mixer) r2.p.mixer.update(0.4);
      } catch (error) {
        report(error);
      }
    }
    if (W.sacked && QM.qbAct !== 'down') {
      QM.qbAct = 'down';
      GN.act(FW, W.s, 'down', { then: 'stay' });
    }
    return true;
  }

  // QB Toss: one frame
  function draw(el, S0) {
    const G = V.G;
    if (!G) return;
    const p = S0.pub,
      now = performance.now(),
      t = now / 1000,
      T = G.T;
    const fresh = G.key !== W.kid + '|' + colOf(S0, W.s);
    if (fresh) cast(G, S0);
    if (fresh && !G.qbpOn) return; // the players come with the next picture
    const P = G.ppl,
      run = W.hiked && !W.res,
      mv = q => run && Math.abs(q.vx) + Math.abs(q.vy) > 0.5;
    W.ol.forEach((q, i) => pose(P.ol[i], q, W.hiked && !W.res ? 'st' : 'cr', 0, t, i));
    W.dl.forEach((q, i) => pose(P.dl[i], q, W.sacked ? 'up' : W.hiked ? 'st' : 'cr', Math.PI, t, i));
    W.wr.forEach((q, i) => {
      const down = W.car === q && W.res && W.res.pts < 50 && W.downAt != null,
        td = W.car === q && W.res && W.res.pts >= 50;
      pose(
        P.wr[i],
        q,
        down ? 'dn' : td ? 'up' : !W.hiked ? 'cr' : run || (W.car === q && !W.res) ? 'run' : 'st',
        0,
        t,
        i * 2,
      );
    });
    W.db.forEach((q, i) => pose(P.db[i], q, !W.hiked ? 'st' : mv(q) ? 'run' : 'st', Math.PI, t, i * 3));
    pose(P.saf, W.saf, !W.hiked ? 'st' : mv(W.saf) ? 'run' : 'st', Math.PI, t, 5);
    // the quarterback: the player's own character (sprite), or a jersey figure if the kit isn't there
    if (G.figs && qbQB(G, S0)) {
    } else if (G.figs) {
      const mood = W.sacked ? 'pout' : W.res && W.res.pts >= 50 ? 'cheer' : W.res && !W.res.pts ? 'pout' : 'happy',
        sp = G.figs.setFig(W.s, mood, { h: 6.2 });
      G.figs.hideAll([W.s]);
      sp.position.set(W.qb.x - 0.4, W.sacked ? -1.2 : 0, W.qb.y - MID);
      if (sp && sp.material) sp.material.rotation = W.sacked ? 1.3 : 0;
      else if (sp) sp.rotation.z = W.sacked ? 1.3 : 0;
    } else pose(P.qb, W.qb, W.sacked ? 'dn' : 'st', 0, t, 0);
    if (!qbPeople2(G, S0, 6.2 * 0.94, now)) qbPeople(G, S0, 6.2 * 0.94);
    // the ball
    const B = W.ball,
      BL = G.ball,
      fb = BL.userData.fb;
    let bx,
      by,
      bz,
      show = true;
    if (B && !W.car && !(B.done && W.res)) {
      const e = Math.min(1, B.t / B.dur);
      bx = B.x0 + (B.tx - B.x0) * e;
      bz = B.y0 + (B.ty - B.y0) * e - MID;
      by = 3.2 + Math.sin(e * Math.PI) * Math.min(10, 2 + B.d * 0.26) - e * 1.2;
      fb.rotation.x = t * 22;
      BL.rotation.y = Math.atan2(-(B.ty - B.y0), B.tx - B.x0);
    } else if (W.car && !(W.res && W.res.pts >= 50 && W.t - W.res.t > 1.5)) {
      bx = W.car.x + 0.5;
      by = 2.4;
      bz = W.car.y - MID + 0.7;
      fb.rotation.x = 0;
    } else if (!W.hiked) {
      bx = W.ol[1].x + 0.9;
      by = 0.45;
      bz = W.ol[1].y - MID;
      fb.rotation.x = 0;
      BL.rotation.y = 0;
    } else if (!B && !W.res) {
      bx = W.qb.x + 0.3;
      by = 3.3;
      bz = W.qb.y - MID + 0.9;
      fb.rotation.x = 0;
    } else show = false;
    BL.visible = G.bshadow.visible = show;
    if (show) {
      BL.position.set(bx, by, bz);
      G.bshadow.position.set(bx, 0.03, bz);
      const k = Math.max(0.35, 1 - by / 16);
      G.bshadow.scale.setScalar(k);
      G.bshadow.material.opacity = 0.28 * k;
    }
    // aim: reticle on the grass and a dotted arc while the quarterback drags
    const aiming = W.hiked && !W.ball && !W.res && W.aimOn;
    G.ret.visible = aiming;
    G.dots.forEach(d => (d.visible = aiming));
    if (aiming) {
      const ax = W.aim.x,
        ay = W.aim.y;
      G.ret.position.set(ax, 0.06, ay - MID);
      G.ret.scale.setScalar(1 + Math.sin(t * 8) * 0.08);
      G.ret.userData.m.color.set(colOf(S0, W.s));
      const d = Math.hypot(ax - W.qb.x, ay - W.qb.y);
      G.dots.forEach((dt, i) => {
        const e = (i + 1) / (G.dots.length + 1);
        dt.position.set(
          W.qb.x + (ax - W.qb.x) * e,
          3.2 + Math.sin(e * Math.PI) * Math.min(10, 2 + d * 0.26) - e * 3,
          W.qb.y - MID + (ay - W.qb.y) * e,
        );
      });
    }
    G.ghost.visible = !!(B && !B.done);
    if (G.ghost.visible) G.ghost.position.set(B.tx, 0.05, B.ty - MID);
    // crowd bobs, jumps on a touchdown
    const hype =
      W.res && W.res.pts >= 50 && W.t - W.res.t < 4 ? 1 : W.res && W.res.pts > 0 && W.t - W.res.t < 2 ? 0.5 : 0;
    if (G.fanY && G.fan.name === 'scn-fans') {
      if (hype || (G.fanN = (G.fanN || 0) + 1) % 2) {
        const a9 = G.fan.instanceMatrix.array,
          w9 = t * (hype ? 12 : 2);
        for (let i = 0; i < G.FAN.length; i++) {
          const f = G.FAN[i],
            s9 = Math.sin(w9 + f.ph);
          a9[i * 16 + 13] = f.y + (s9 > 0 ? s9 * (hype ? 1 : f.a) : 0);
        }
        G.fan.instanceMatrix.needsUpdate = true;
      }
    } // only their height changes
    else
      for (let i = 0; i < G.FAN.length; i++) {
        G.fanY = 1;
        const f = G.FAN[i];
        G.v.set(f.x, f.y + Math.max(0, Math.sin(t * (hype ? 12 : 2) + f.ph)) * (hype ? 1 : f.a), f.z);
        G.m4.compose(G.v, G.q, G.sc);
        G.fan.setMatrixAt(i, G.m4);
      }
    G.fan.instanceMatrix.needsUpdate = true;
    // confetti
    if (W.res && W.res.pts >= 50 && !W.cf) {
      W.cf = 1;
      G.cfP = [];
      for (let i = 0; i < G.CF; i++)
        G.cfP.push({
          x: GZ + Math.random() * 10,
          y: 14 + Math.random() * 8,
          z: (Math.random() - 0.5) * 40,
          vx: (Math.random() - 0.5) * 6,
          vy: -4 - Math.random() * 4,
          r: Math.random() * 6,
          rs: 2 + Math.random() * 6,
          t0: t,
        });
    }
    G.cfm.visible = G.cfP.length > 0 && W.res && W.t - W.res.t < 5;
    if (G.cfm.visible) {
      G.cfP.forEach((c, i) => {
        const e = t - c.t0;
        G.v.set(c.x + c.vx * e, Math.max(0.1, c.y + c.vy * e), c.z + Math.sin(e * 3 + c.r) * 1.5);
        G.q.setFromEuler(new T.Euler(c.r + e * c.rs, e * c.rs, 0));
        G.m4.compose(G.v, G.q, G.sc);
        G.cfm.setMatrixAt(i, G.m4);
      });
      G.cfm.instanceMatrix.needsUpdate = true;
      G.q.identity();
    }
    // camera: high on the near sideline, panning gently with the play

    const up36 = document.documentElement.classList.contains('upr'),
      want = up36
        ? W.qb.x + 13 // upright phone: only the middle third is seen, so it stands over the play and the receivers
        : -15;
    // qbwide: whole field, fixed
    G.camX += (want - G.camX) * (up36 ? 0.12 : 0.05);
    {
      const mom =
        (W.car || W.sacked || (B && !B.done && B.t > B.dur * 0.55) || undefined) && !(W.res && W.t - W.res.t > 3.2); // close-up on the moment
      const qc = undefined,
        tx = W.car ? W.car.x : W.sacked || qc ? W.qb.x : B ? B.tx : -15,
        tz = (W.car ? W.car.y : W.sacked || qc ? W.qb.y : B ? B.ty : MID) - MID;
      const k = (G.qmK = (G.qmK || 0) + ((mom ? 1 : 0) - (G.qmK || 0)) * 0.06),
        cx = (G.qmX = G.qmX == null ? tx : G.qmX + (tx - G.qmX) * 0.12),
        cz = (G.qmZ = G.qmZ == null ? tz : G.qmZ + (tz - G.qmZ) * 0.12);
      /*
       * before the snap the camera stands by the line of scrimmage (players big), it swings out to
       * the whole field on the hike
       */
      const pre = !W.hiked && !W.res && W.ol && W.ol[1] ? 1 : 0;
      G.preK = G.preK == null ? pre : G.preK + (pre - G.preK) * (pre ? 0.05 : 0.13);
      const Q9 = qbNear(T, G, B);
      if (Q9) {
        const e = G.preK * (1 - k),
          ox = W.ol ? W.ol[1].x : 0;
        G.cam.position
          .copy(Q9.p)
          .lerp(Q9.a.set(cx + 13, 9.5, cz + 21), k)
          .lerp(L.onePhone ? Q9.b.set(ox + 4, 24, 42) : Q9.b.set(ox + 1, 15, 33), e);
        G.cam.lookAt(Q9.l.lerp(Q9.a.set(cx - 1, 2.6, cz), k).lerp(Q9.b.set(ox + 3, 2, 0), e));
      } else {
        const L3 = (a, b) => a + (b - a) * k;
        G.cam.position.set(L3(G.camX, cx + 13), L3(70, 9.5), L3(86, cz + 21));
        {
          const e = G.preK * (1 - k);
          if (e > 0.002)
            G.cam.position.lerp(
              new T.Vector3((W.ol ? W.ol[1].x : 0) + (L.onePhone ? 4 : 1), L.onePhone ? 24 : 15, L.onePhone ? 42 : 33),
              e,
            );
          G.cam.lookAt(
            L3(G.camX, cx - 1) + e * ((W.ol ? W.ol[1].x : 0) + 3 - L3(G.camX, cx - 1)),
            L3(0, 2.6) + e * 2,
            L3(-6, cz) * (1 - e),
          );
        } // in front of the runner: faces, chasers behind
      }
    }
    if (QM.arms && QM.arms.length) {
      G.scene.updateMatrixWorld(true);
      for (const [key, kind, kk] of QM.arms) {
        try {
          qmArms(T, GamePlayers3d.rec(QM.W3, key), kind, kk);
        } catch (error) {
          report(error);
        }
      }
    }
    try {
      qbHold(G);
    } catch (error) {
      report(error);
    }
    window.batchDrawing && window.batchDrawing(T, G.scene);
    G.R.render(G.scene, G.cam);
    // DOM banners: result, hike prompt
    const msg = el.querySelector('.qbmsg');
    let mh = '';
    if (W.res && W.t - W.res.t < 3.2) {
      const R0 = W.res,
        good = R0.pts > 0,
        note = resultNote(S0, R0);
      mh = `<div class="qbres ${good ? (R0.pts >= 50 ? 'td' : 'ok') : 'no'}"><b>${R0.txt === 'CATCH!' ? 'CATCH!' : esc(R0.txt)}</b>${good ? `<em>+${R0.pts}</em>` : ''}${note ? `<i>${note}</i>` : ''}</div>`;
    } else if (!W.hiked && p.phase === 'aim')
      mh = `<div class="qbhike" style="--pc:${colOf(S0, W.s)}">${L.av(W.s)}<span><b>${nm(S0, W.s)}</b>${(S0.seats || {})[W.s] && S0.seats[W.s].bot ? 'gets ready to throw' : L.onePhone ? 'touch the field to hike' : 'touch your phone to hike'}${lastThrow(p) ? `<small>${lastThrow(p)}</small>` : ''}</span></div>`;
    paint(msg, mh);
  }

  // QB Toss: where the camera is
  /* the camera keeps the quarterback, the receivers and the target just inside the picture, then follows the ball */
  const QN = { off: false };
  function qbNear(T, G, B) {
    if (QN.off) return null;
    const C =
        G.qn ||
        (G.qn = { p: new T.Vector3(), l: new T.Vector3(), a: new T.Vector3(), b: new T.Vector3(), c: null, t: 0 }),
      now = performance.now(),
      dt = Math.min(0.1, (now - C.t) / 1000 || 0.016);
    C.t = now;
    const P = [],
      add = (x, y, h) => P.push([x, h || 0, y - MID]),
      man = (q, m) => {
        add(q.x - m, q.y, 0);
        add(q.x + m, q.y, 3.6);
      };
    if (B && !B.done) {
      const f = Math.min(1, B.t / B.dur),
        n = W.wr.reduce((a, b) => (Math.hypot(b.x - B.tx, b.y - B.ty) < Math.hypot(a.x - B.tx, a.y - B.ty) ? b : a));
      man({ x: B.x0 + (B.tx - B.x0) * f, y: B.y0 + (B.ty - B.y0) * f }, 4);
      add(B.x0 + (B.tx - B.x0) * f, B.y0 + (B.ty - B.y0) * f, G.ball.position.y + 1);
      man({ x: B.tx, y: B.ty }, 4);
      man(n, 3);
    } else if (!B && !W.res && !W.car) {
      man(W.qb, 3);
      W.wr.forEach(q => {
        man(q, 3);
        if (W.hiked) add(q.x + 6, q.y, 0);
      });
      if (W.hiked && W.aimOn) man(W.aim, 3);
    }
    if (P.length || !C.c) {
      if (!P.length) man(W.qb, 14);
      // the picture is 37 degrees high; an upright phone sees only the middle of it ( vx = pixels cut off each side)
      const R = document.documentElement,
        vx = R.classList.contains('upr') ? parseFloat(R.style.getPropertyValue('--vx')) || 0 : 0,
        tv = Math.tan((37 * Math.PI) / 360),
        th = ((tv * 16) / 9) * (1 - vx / 960),
        S = Math.sin(0.6),
        K = Math.cos(0.6);
      const fit = (u, lo, hi) => {
        let a = -1e9,
          b = 1e9;
        for (const q of P) {
          const d = -q[1] * S - q[2] * K,
            v = u ? q[1] * K - q[2] * S : q[0];
          a = Math.max(a, v - hi * d);
          b = Math.min(b, v + lo * d);
        }
        return [a, b, lo, hi, (a - b) / (lo + hi)];
      };
      const X = fit(0, th * 0.92, th * 0.92),
        Y = fit(1, tv * 0.82, tv * 0.7),
        D = Math.max(44, Math.min(112, Math.max(X[4], Y[4]))),
        mid = F => (F[0] - F[3] * D + F[1] + F[2] * D) / 2,
        w = [mid(X), mid(Y), D];
      if (!C.c) C.c = w;
      else {
        const e = 1 - Math.exp(-dt * (B ? 5 : D > C.c[2] ? 6 : 3));
        C.c = C.c.map((v, i) => v + (w[i] - v) * e);
      }
    }
    const [x, y, D] = C.c,
      S = Math.sin(0.6),
      K = Math.cos(0.6);
    C.p.set(x, y * K + D * S, -y * S + D * K);
    C.l.set(x, y * K, -y * S);
    return C;
  }
  /* a round close-up of the quarterback (they are tiny on the wide field): ready, arm back, throw, then happy or sad */
  function qbCam(el, S0, G) {
    const GN = window.GamePlayers3d,
      box = el.querySelector('.qbtv.play');
    if (window.closeUpBroken || !GN || !GN.overlay || !GN.ready || !box) return;
    let h = box.querySelector('.qbcam');
    if (!h) {
      h = document.createElement('div');
      h.className = 'qbcam';
      h.innerHTML = '<i></i><b></b>';
      box.appendChild(h);
    }
    const O = h.__o || (h.__o = GN.overlay(h.firstChild));
    if (!O || !O.on) return;
    const s = W.s,
      R0 = W.res,
      nx = nm(S0, s);
    if (h.__n !== nx) {
      h.__n = nx;
      h.style.setProperty('--pc', colOf(S0, s));
      h.lastChild.innerHTML = nx;
    }
    const st = W.sacked
        ? 'hit'
        : R0 && W.t - R0.t > 0.35
          ? R0.pts
            ? 'cheer'
            : 'pout'
          : W.ball
            ? 'throw'
            : W.hiked
              ? 'darthold'
              : 'happy',
      k = W.kid + st,
      yaw = R0 && !W.sacked && st !== 'throw' ? 0.25 : 1.05;
    if (h.__k !== k) {
      h.__k = k;
      if (st !== 'throw' && st !== 'hit') O.stop(s);
      O.hide([s]);
      const f = O.place(s, 0.47, 1.3, st === 'throw' || st === 'hit' ? 'darthold' : st, {
        h: 5.6,
        yaw,
        kit: qbKit(colOf(S0, s)),
      });
      if (!f) {
        h.__k = 0;
        return;
      }
      if (st === 'throw') {
        O.act(s, 'throw', { yaw, then: 'idle' });
        const r = GN.rec(O.W, s);
        if (r) (r.p.mixer.update(0.25), (r.p.t += 0.25));
      } else if (st === 'hit') O.act(s, 'hit', { yaw, then: 'idle' });
    }
    const r = GN.rec(O.W, s);
    if (!r) return;
    if (!h.__b && G.ball) {
      h.__b = G.ball.clone();
      O.W.scene.add(h.__b);
    }
    const b = h.__b;
    if (!b) return;
    b.visible = !R0 && (!W.ball || (r.p.anim === 'throw' && r.p.t < r.p.at));
    const hp = b.visible && GN.hand(O.W, s, 'R');
    if (hp) {
      b.position.set(hp.x + 0.12, hp.y + 0.12, hp.z + 0.12);
      b.scale.setScalar(1);
      b.rotation.set(0, -0.5, 0.5);
    }
  }

  // QB Toss: the score and the words on the big screen
  /* what makes this throw worth a cheer: the lead, a run of catches, the longest one so far */
  function resultNote(S0, res) {
    const p = S0.pub,
      seat = W.s,
      counted = p.phase === 'after',
      before = p.scores[seat] - (counted ? res.pts : 0),
      throws = (p.hist[seat] || []).slice(0, counted ? -1 : undefined),
      rest = p.P.filter(s => s !== seat).map(s => p.scores[s]),
      best = Math.max(0, ...rest);
    if (!res.pts) return '';
    if (rest.length && best > 0 && before <= best && before + res.pts > best) return 'Takes the lead!';
    let run = 1;
    while (run <= throws.length && throws[throws.length - run] > 0) run++;
    if (run >= 3) return `${run} catches in a row!`;
    const others = Object.values(p.hist).flat().filter(Boolean);
    if (res.pts < 50 && res.pts >= 15 && others.every(v => v <= res.pts)) return 'Longest catch so far';
    return '';
  }
  function lastThrow(p) {
    if (p.sd) return 'one throw decides it';
    if (p.round !== p.n) return '';
    const need = Math.max(...p.P.filter(s => s !== p.kicker).map(s => p.scores[s])) - p.scores[p.kicker] + 1;
    return need > 0 && need <= 50 ? `last throw, needs ${need} to lead` : 'last throw';
  }
  /* HUD: the shared Lavi scoreboard (look) */
  function hudHTML(S0) {
    const p = S0.pub,
      now = L.now(),
      left = p.phase === 'aim' && p.dl ? Math.max(0, Math.ceil((p.dl - now) / 1000)) : null;
    const sub = p.sd ? `Sudden death${p.sd > 1 ? ' ' + p.sd : ''}` : `Throw ${p.round} of ${p.n}`;
    return `<div class="lsb-title"><b>QB Toss</b><span>${sub}</span></div>
      <div class="lsb-row-list">${p.P.map(s => `<div class="lsb-chip${s === p.kicker ? ' up' : ''}${p.sd && !p.kickers.includes(s) ? ' out' : ''}" style="--pc:${colOf(S0, s)}">${L.av(s)}<span>${nm(S0, s)}</span><em>${p.scores[s]}</em>${s === p.kicker && left != null ? `<i class="${left <= 5 ? 'low' : ''}">⏱${left}</i>` : ''}</div>`).join('')}</div>`;
  }
  function setupHTML(S0) {
    const p = S0.pub;
    return `<div class="qbset"><div class="qbset-ban">QB Toss</div><p>Take turns at quarterback. Hit your receivers in stride!</p>
      <div class="ppl">${p.P.map(s => `<div style="--pc:${colOf(S0, s)}">${L.av(s)}<span>${nm(S0, s)}</span></div>`).join('')}</div>
      <div class="how"><div><b>Your play</b>Touch your phone to snap the ball</div><div><b>Aim</b>Drag to move the target on the TV. Throw ahead of your receiver, then let go</div><div><b>Score</b>A catch scores the yards gained. A touchdown is 50</div></div>
      <p class="qbset-go">${nm(S0, p.P[0])} ${L.onePhone ? 'starts the game on their phone' : 'presses Start'} · ${p.n} throws each</p></div>`;
  }
  function frame(el, S0) {
    const p = S0.pub;
    if (!p || !p.P) return;
    if (p.phase === 'setup') {
      W = null;
      if (V.G && V.el === el) {
        V.G.R.dispose();
        V.G = null;
      }
      return paint(el, `<div class="qbtv">${setupHTML(S0)}</div>`);
    }
    if (!el.querySelector('.qbtv.play')) {
      el.__hk = null;
      if (V.G) {
        try {
          V.G.R.dispose();
        } catch (error) {
          report(error);
        }
        V.G = null;
      }
      L.paint(
        el,
        `<div class="qbtv play"><canvas class="qbc" width="1920" height="1080"></canvas><div class="qbmsg"></div><div class="qbhud lsb"></div><div class="qbload">The players are walking on<i><u></u><u></u><u></u></i></div></div>`,
      );
      V.el = el;
      V.since = performance.now();
    }
    if (!V.G && !V.wait) {
      V.wait = true;
      Promise.all([loadT(), document.fonts ? document.fonts.load('40px "Lavi Display"').catch(() => {}) : 0])
        .then(async ([T]) => {
          const c = el.querySelector('canvas.qbc');
          if (c && c.isConnected) {
            V.T = T;
            const G = await build(el, T);
            if (c.isConnected && V.el === el) V.G = G;
            else G.R.dispose();
          }
          V.wait = false;
        })
        .catch(() => {
          V.wait = false;
        });
    }
    if (p.kicker && (!W || W.gid !== p.gid || W.kid !== p.kid)) W = linedUp(p, S0);
    paint(el.querySelector('.qbhud'), hudHTML(S0));
    if (!W) return;
    const t = performance.now(),
      rdt = (t - (W.tl || t)) / 1000;
    W.tl = t;
    // the play runs on the server's clock from the snap, in small steps (so a slow TV frame rate can't slow the play down)
    if (!W.hiked && (p.phase === 'play' || p.phase === 'after') && p.t0 && p.kid === W.kid) {
      W.hiked = true;
      W.t = 0;
      snd('hike');
    }
    if (W.hiked) {
      let need = Math.min(0.3, (L.now() - p.t0) / 1000 - W.t),
        n = 0;
      if ((L.now() - p.t0) / 1000 - W.t < 0.6) need = Math.min(need, Math.max(0.012, rdt * 1.7));
      // catches up over a few pictures, no jump at the snap
      while (need > 1e-4 && n++ < 20) {
        const h = Math.min(0.02, need);
        step(S0, h);
        need -= h;
      }
    }
    const load = el.querySelector('.qbload:not(.off)');
    if (
      load &&
      (performance.now() - V.since > 8000 || (V.G && V.G.qbpOn && (!V.G.scene.__warm || V.G.scene.__warm.shown)))
    ) {
      load.classList.add('off');
      setTimeout(() => load.remove(), 600);
    }
    if (V.G) {
      draw(el, S0);
      try {
        qbCam(el, S0, V.G);
      } catch (e) {
        window.closeUpBroken = 1;
        console.warn('qb close-up', e && e.message);
      }
    }
  }

  addStyles(`
/* QB Toss: how the TV and the phones look */
/* for the end-to-end test */
html.ingame:has(.qbtv) .tvtop,
html.ingame:has(.qbtv) #host,
html.ingame:has(.qbtv) #bubble {
  display: none !important;
}
html.ingame:has(.qbtv) #stage {
  top: 0;
  padding: 0;
}
.qbload {
  position: absolute;
  inset: 0;
  z-index: 6;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 26px;
  background: #fff0f6;
  color: #e0357f;
  font:
    700 64px/1.1 Fredoka,
    sans-serif;
  text-align: center;
  transition: opacity 0.5s;
}
.qbload.off {
  opacity: 0;
}
html.tv3d .qbload {
  font-size: max(26px, 5.5vmin);
}
.qbload i {
  display: flex;
  gap: 18px;
}
.qbload u {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: currentColor;
  animation: qbdot 1s infinite alternate;
}
.qbload u:nth-child(2) {
  animation-delay: 0.25s;
}
.qbload u:nth-child(3) {
  animation-delay: 0.5s;
}
@keyframes qbdot {
  from {
    opacity: 0.25;
  }
}
.qbtv {
  position: absolute;
  inset: 0;
  overflow: hidden;
  font-family: 'Lavi Text', ui-rounded, system-ui, sans-serif;
  color: #fff;
  background: radial-gradient(ellipse at 50% 30%, #2b5fb8, #171722 75%);
}
.qbtv canvas {
  position: absolute;
  left: 0;
  top: 0;
  width: 1920px;
  height: 1080px;
}
.qbhud {
  position: absolute;
  left: 28px;
  right: 28px;
  top: 22px;
  display: flex;
  align-items: center;
  gap: 18px;
  z-index: 3;
}
.qbmsg {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
}
html.upr {
  --qbt: 40%;
}
.qbres {
  position: absolute;
  left: 50%;
  top: var(--qbt, 23%);
  transform: translate(-50%, -50%) skewX(-8deg);
  display: flex;
  align-items: center;
  gap: 26px;
  padding: 18px 54px;
  background: linear-gradient(#25234d, #171722);
  border: 6px solid #f2559a;
  border-radius: 22px;
  box-shadow:
    0 14px 0 rgba(0, 0, 0, 0.35),
    0 0 60px rgba(0, 0, 0, 0.35);
  animation: qbpop 0.45s cubic-bezier(0.3, 1.6, 0.5, 1);
}
.qbres b {
  font-family: 'Lavi Display', sans-serif;
  font-weight: 400;
  font-size: 104px;
  line-height: 1;
  letter-spacing: 2px;
  color: #fff;
  text-shadow: 0 6px 0 rgba(0, 0, 0, 0.35);
}
.qbres em {
  font-style: normal;
  font-family: 'Lavi Display', sans-serif;
  font-size: 96px;
  color: #ffc1da;
  text-shadow: 0 6px 0 rgba(0, 0, 0, 0.35);
}
.qbres.td {
  background: linear-gradient(#e8414b, #a81f2c);
}
.qbres.td b {
  font-size: 128px;
}
.qbres.ok {
  background: linear-gradient(#2fae5c, #1b7a3c);
}
.qbres.no {
  border-color: #ffffff;
  background: linear-gradient(#4a4a6a, #25243e);
}
@keyframes qbpop {
  from {
    transform: translate(-50%, -50%) skewX(-8deg) scale(0.3);
    opacity: 0;
  }
}
.qbhike {
  position: absolute;
  left: 50%;
  bottom: 54px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 12px 40px 12px 12px;
  background: linear-gradient(#25234d, #171722);
  border: 5px solid var(--pc);
  border-radius: 999px;
  box-shadow: 0 10px 0 rgba(0, 0, 0, 0.35);
  animation: qbbreath 1.6s ease-in-out infinite;
}
.qbhike span {
  display: flex;
  flex-direction: column;
  font-size: 30px;
  font-weight: 700;
  color: #ffc1da;
  text-transform: uppercase;
  letter-spacing: 2px;
}
.qbhike span b {
  font-family: 'Lavi Display', sans-serif;
  font-weight: 400;
  font-size: 46px;
  color: #fff;
  letter-spacing: 0;
  text-transform: none;
  line-height: 1;
}
:root .qbhike .av {
  width: 84px !important;
  height: 84px !important;
  overflow: hidden;
  display: grid;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 5px var(--pc);
  border: 0 !important;
  box-sizing: border-box;
}
:root .qbhike .av > * {
  width: 100% !important;
  height: 100% !important;
  border: 0 !important;
  box-sizing: border-box;
}
@keyframes qbbreath {
  50% {
    transform: translateX(-50%) scale(1.04);
  }
}
.qbset {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  background: linear-gradient(#25234d, #171722);
  border: 6px solid #f2559a;
  border-radius: 34px;
  box-shadow:
    0 18px 0 rgba(0, 0, 0, 0.35),
    0 18px 80px rgba(0, 0, 0, 0.5);
  padding: 0 60px 34px;
  text-align: center;
  min-width: 980px;
  z-index: 6;
}
.qbset-ban {
  display: inline-block;
  margin: -46px 0 6px;
  padding: 10px 60px;
  transform: skewX(-8deg);
  background: #e8414b;
  border: 6px solid #f2559a;
  border-radius: 20px;
  font-family: 'Lavi Display', sans-serif;
  font-size: 84px;
  line-height: 1.05;
  color: #fff;
  text-shadow: 0 6px 0 rgba(0, 0, 0, 0.3);
  box-shadow: 0 10px 0 rgba(0, 0, 0, 0.3);
}
.qbset p {
  font-size: 30px;
  font-weight: 700;
  margin: 12px 0;
}
.qbset .ppl {
  display: flex;
  justify-content: center;
  gap: 30px;
  margin: 22px 0;
}
.qbset .ppl > div {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  font-size: 24px;
  font-weight: 700;
}
:root .qbset .ppl .av {
  width: 96px !important;
  height: 96px !important;
  overflow: hidden;
  display: grid;
  border-radius: 50%;
  background: #fff;
  box-shadow:
    0 0 0 6px var(--pc),
    0 8px 0 4px rgba(0, 0, 0, 0.3);
  border: 0 !important;
  box-sizing: border-box;
}
:root .qbset .ppl .av > * {
  width: 100% !important;
  height: 100% !important;
  border: 0 !important;
  box-sizing: border-box;
}
.qbset .how {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
  margin-top: 20px;
}
.qbset .how div {
  background: #fff7e3;
  color: #2a2340;
  border: 4px solid #e8c766;
  border-radius: 20px;
  padding: 16px;
  font-size: 22px;
  font-weight: 600;
}
.qbset .how b {
  display: block;
  font-family: 'Lavi Display', sans-serif;
  font-weight: 400;
  font-size: 38px;
  color: #e8414b;
}
.qbset-go {
  margin-top: 22px !important;
  color: #ffc1da;
}

.qbp {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  width: 100%;
  text-align: center;
}
.qbhd2 {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  min-height: 52px;
}
.qbp .qbt {
  font-size: 22px;
  font-weight: 900;
}
.qbp .sub {
  font-size: 15px;
  font-weight: 700;
  opacity: 0.8;
}
.qbpad {
  position: relative;
  width: 100%;
  height: min(62vh, 520px);
  border-radius: 22px;
  overflow: hidden;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  background: repeating-linear-gradient(90deg, #306c08 0 34px, #377c08 34px 68px);
  box-shadow: inset 0 0 0 6px var(--pc);
}
.qbpad .ez {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 16%;
  background: var(--pc);
  opacity: 0.85;
}
.qbpad .hint {
  position: absolute;
  left: 6%;
  right: 20%;
  top: 40%;
  transform: translateY(-50%);
  font-weight: 900;
  font-size: 21px;
  color: #fff;
  text-shadow: 0 2px 0 rgba(0, 0, 0, 0.4);
  pointer-events: none;
}
.qbpad .dot {
  position: absolute;
  width: 54px;
  height: 54px;
  margin: -27px 0 0 -27px;
  border-radius: 50%;
  border: 5px solid #fff;
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.3);
  pointer-events: none;
  display: none;
}
.qbpad.hiked .dot {
  display: block;
}
.qbpad.wait {
  filter: grayscale(0.6) brightness(0.85);
}
.play-card {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.play-card text {
  font:
    600 15px Fredoka,
    sans-serif;
  fill: #fff;
  fill-opacity: 0.75;
  text-anchor: middle;
  dominant-baseline: central;
}
.play-card .runs {
  fill: var(--pc);
  stroke: #fff;
  stroke-width: 3.5;
}
.play-card polyline {
  fill: none;
  stroke-width: 5;
  stroke-dasharray: 1 9;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.play-card .you {
  fill: #fff;
  stroke: var(--pc);
  stroke-width: 4;
}
.play-card .you-name {
  fill: var(--pc);
  fill-opacity: 1;
  font-size: 14px;
}
.qbpad.hiked .runs {
  opacity: 0.55;
}
.qbn {
  display: flex;
  gap: 8px;
  width: 100%;
}
.qbn button {
  flex: 1;
  border: 0;
  border-radius: 14px;
  padding: 14px 4px;
  font: inherit;
  font-weight: 900;
  font-size: 17px;
  background: rgba(127, 127, 127, 0.15);
  color: inherit;
}
.qbn button.on {
  background: #1b6e2a;
  color: #fff;
}
.qbwait {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  text-align: center;
  padding-top: 8px;
}
.qbwait b {
  font-size: 24px;
}
.qbwait span {
  font-size: 16px;
  font-weight: 700;
  opacity: 0.85;
}
`);
  // QB Toss: the phone: aim, throw and the next play
  /* phone: touch to hike, drag to aim (like a trackpad), let go to throw */
  const PH = { kid: 0, hiked: false, aim: null, start: null, moved: 0, thrown: 0, sent: 0, timer: null };
  const AXX = 50,
    AXY = FH; // a full pad drag moves the target 50 yards downfield / all the way across
  function sendAim() {
    PH.timer = null;
    PH.sent = performance.now();
    if (PH.aim) L.live('a', { x: +PH.aim.x.toFixed(2), y: +PH.aim.y.toFixed(2) });
  }
  function queueAim() {
    const n = performance.now();
    if (n - PH.sent > 40) sendAim();
    else if (!PH.timer) PH.timer = setTimeout(sendAim, 40 - (n - PH.sent));
  }
  /* the play drawn on the phone's field: yard lines, your receivers and where each one will run */
  function playCard(pad, S) {
    const p = S.pub,
      w = pad.clientWidth,
      h = pad.clientHeight,
      X = x => (((x - XMIN) / (GZ + 10 - XMIN)) * w).toFixed(1),
      Y = y => ((y / FH) * h).toFixed(1),
      size = Math.min(w, h);
    if (!w || !h) return;
    const play = linedUp(p, S),
      lines = [],
      runs = [];
    for (let x = -10; x <= GZ; x += 5)
      lines.push(
        `<path d="M${X(x)} 0V${h}" stroke="#fff" stroke-opacity="${x === GZ ? 1 : 0.4}" stroke-width="${x === GZ ? 4 : 2}"/>`,
      );
    for (let x = -5; x < GZ; x += 10)
      for (const y of [0.05, 0.95]) lines.push(`<text x="${X(x)}" y="${h * y}">${50 - Math.abs(x - (GZ - 50))}</text>`);
    lines.push(`<path d="M${X(0)} 0V${h}" stroke="#3b8cff" stroke-width="4"/>`);
    for (const q of play.wr) {
      const pts = q.pts.map(([x, y]) => [X(x), Y(Math.max(1, Math.min(FH - 1, y)))]);
      runs.push(
        `<polyline points="${pts.map(a => a.join()).join(' ')}" marker-end="url(#qbrun)"/><circle cx="${pts[0][0]}" cy="${pts[0][1]}" r="${size * 0.035}"/>`,
      );
    }
    const me = [X(play.qb.x), Y(play.qb.y)];
    pad.insertAdjacentHTML(
      'afterbegin',
      `<svg class="play-card" viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><marker id="qbrun" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#fff"/></marker></defs><g class="yards">${lines.join('')}</g><g class="runs">${runs.join('')}</g><circle class="you" cx="${me[0]}" cy="${me[1]}" r="${size * 0.045}"/><text class="you-name" x="${me[0]}" y="${me[1]}">QB</text></svg>`,
    );
  }
  function wirePad(pad) {
    const dot = pad.querySelector('.dot'),
      show = () => {
        if (!PH.aim) return;
        const r = pad.getBoundingClientRect();
        dot.style.left = (((PH.aim.x - XMIN) / (GZ + 10 - XMIN)) * r.width).toFixed(0) + 'px';
        dot.style.top = ((PH.aim.y / FH) * r.height).toFixed(0) + 'px';
      };
    show();
    pad.addEventListener('pointerdown', e => {
      e.preventDefault();
      const p = L.state && L.state.pub;
      if (!p || p.kicker !== L.seat || PH.thrown === p.kid) return;
      PH.pid = e.pointerId;
      L.holdPointer(pad, e.pointerId);
      if (p.phase === 'aim' && !PH.hiked) {
        PH.hiked = true;
        PH.aim = { x: 12, y: MID };
        L.g('hike');
        pad.classList.add('hiked');
        const h = pad.querySelector('.hint');
        if (h) h.textContent = 'Drag to aim, let go to throw';
        navigator.vibrate && navigator.vibrate(12);
      }
      PH.start = {
        x: e.clientX,
        y: e.clientY,
        ax: PH.aim ? PH.aim.x : 12,
        ay: PH.aim ? PH.aim.y : MID,
        first: PH.moved === 0,
      };
      show();
    });
    pad.addEventListener('pointermove', e => {
      if (!PH.start || !PH.aim || e.pointerId !== PH.pid) return;
      const r = pad.getBoundingClientRect(),
        dx = e.clientX - PH.start.x,
        dy = e.clientY - PH.start.y;
      if (Math.hypot(dx, dy) > 6) PH.moved++;
      PH.aim.x = Math.max(XMIN + 2, Math.min(GZ + 9, PH.start.ax + (dx / r.width) * AXX));
      PH.aim.y = Math.max(0.5, Math.min(FH - 0.5, PH.start.ay + (dy / r.height) * AXY));
      show();
      queueAim();
    });
    const up = e => {
      if (e.pointerId !== PH.pid) return;
      const st = PH.start;
      PH.start = null;
      if (!st || !PH.aim) return;
      const p = L.state && L.state.pub;
      if (!p || p.kicker !== L.seat || (p.phase !== 'play' && p.phase !== 'aim')) return;
      if (st.first && PH.moved === 0) return; // the hike touch on its own doesn't throw
      PH.thrown = p.kid;
      sendAim();
      L.g('throw', { kid: p.kid, x: +PH.aim.x.toFixed(2), y: +PH.aim.y.toFixed(2) });
      pad.classList.add('wait');
      const h = pad.querySelector('.hint');
      if (h) h.textContent = 'Watch the TV!';
    };
    pad.addEventListener('pointerup', up);
    pad.addEventListener('pointercancel', e => {
      if (e.pointerId === PH.pid) PH.start = null;
    });
  }

  // QB Toss: the game itself
  L.game('tvqb', {
    title: 'QB Toss',
    hideHost: true,
    noBubble: true,
    noLeadBan: true,
    tv(el, S) {
      const run = () => {
        const S2 = L.state;
        if (!S2 || S2.key !== 'tvqb' || !el.isConnected) {
          el.__raf = 0;
          return;
        }
        el.__rt = performance.now();
        if (S2.pub) frame(el, S2);
        el.__raf = requestAnimationFrame(run);
      };
      if (el.__raf && performance.now() - el.__rt < 700) return;
      cancelAnimationFrame(el.__raf);
      run();
    },
    tvMsg(m) {
      if (m.t !== 'qbin' || !W || m.kid !== W.kid) return;
      W.aim = { x: m.x, y: m.y };
      W.aimOn = true;
    },
    ph(el, S) {
      const p = S.pub,
        me = L.seat;
      if (p.over)
        return paint(
          el,
          `<div class="qbwait">${L.fig(me, p.over.winner === me ? 'cheer' : 'happy')}<b>${p.over.winner === me ? 'You won!' : p.over.winner === 'tie' ? "It's a tie!" : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`,
        );
      if (!p.P.includes(me))
        return paint(el, `<div class="qbwait"><b>Watch the TV</b><span>QB Toss is on</span></div>`);
      if (p.phase === 'setup') {
        if (me !== p.P[0])
          return paint(
            el,
            `<div class="qbwait">${L.fig(me, 'happy')}<b>QB Toss</b><span>${nm(S, p.P[0])} starts the game. On your turn: touch to hike, drag to aim, let go to throw.</span></div>`,
          );
        return paint(
          el,
          `<h1 class="h">QB Toss</h1><p class="hs">Take turns at quarterback on the TV. Tap to start, aim ahead of a receiver, let go to throw.</p><div style="font-weight:900;font-size:14px;opacity:.7;margin:8px 0 6px">How many throws?</div><div class="qbn">${p.throws.map(n => `<button class="${p.n === n ? 'on' : ''}" data-a="qb-n" data-v="${n}">${n} throws</button>`).join('')}</div><p class="hs">About ${Math.max(1, Math.round((p.P.length * p.n * 13) / 60))} minutes.</p><button class="btn pink" data-a="qb-go" style="margin-top:12px">Start</button>`,
        );
      }
      const mine = p.kicker === me,
        round = p.sd ? 'Sudden death' : `Throw ${p.round} of ${p.n}`;
      if (mine && (p.phase === 'aim' || p.phase === 'play')) {
        if (PH.kid !== p.kid) {
          PH.kid = p.kid;
          PH.hiked = p.phase === 'play';
          PH.aim = PH.hiked ? { x: 12, y: MID } : null;
          PH.moved = 0;
          PH.start = null;
        }
        const head = `<div class="qbt">Your throw! · ${p.scores[me]} points</div><div class="sub">${round} · ${p.phase === 'aim' ? 'The arrows show where they run' : PH.thrown === p.kid ? 'Watch the TV!' : 'Throw ahead of a receiver'}</div>`;
        if (el.querySelector('.qbpad') && el.__kid === p.kid) {
          paint(el.querySelector('.qbhd2'), head);
          return;
        }
        el.__kid = p.kid;
        paint(
          el,
          `<div class="qbp" style="--pc:${colOf(S, me)}"><div class="qbhd2">${head}</div><div class="qbpad${PH.hiked ? ' hiked' : ''}${PH.thrown === p.kid ? ' wait' : ''}"><div class="ez"></div><div class="hint">${PH.thrown === p.kid ? 'Watch the TV!' : PH.hiked ? 'Drag to aim, let go to throw' : 'Touch to hike the ball'}</div><div class="dot"></div></div></div>`,
        );
        el.querySelector('.qbhd2').__hk = head;
        playCard(el.querySelector('.qbpad'), S);
        wirePad(el.querySelector('.qbpad'));
        return;
      }
      el.__kid = null;
      const last = p.last && p.last.s === me && p.phase === 'after' ? p.last : null;
      const title = last
        ? last.pts >= 50
          ? 'Touchdown! +50'
          : last.pts
            ? `Catch! +${last.pts}`
            : last.txt === 'SACKED!'
              ? 'Sacked!'
              : last.txt === 'PICKED OFF!'
                ? 'Picked off!'
                : last.txt === 'BROKEN UP!'
                  ? 'Broken up!'
                  : 'Incomplete'
        : p.kicker
          ? `${nm(S, p.kicker)} is throwing`
          : 'Watch the TV';
      const ki = p.kickers.indexOf(p.kicker),
        mi = p.kickers.indexOf(me);
      return paint(
        el,
        `<div class="qbwait">${L.fig(last ? me : p.kicker || me, last ? (last.pts ? 'cheer' : 'pout') : 'happy')}<b>${title}</b><span>You have ${p.scores[me]} points · ${round}${mi === ki + 1 ? ' · you are next!' : ''}</span></div>`,
      );
    },
    act(a, b) {
      const d = b && b.dataset ? b.dataset : b || {};
      if (a === 'qb-n') L.g('n', { n: +d.v });
      if (a === 'qb-go') L.g('go');
    },
  });
})();
