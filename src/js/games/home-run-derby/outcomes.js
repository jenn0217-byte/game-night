/*
 * Home Run Derby v4: real outcomes by timing, pitch mix with tells, camera follows the ball, player
 * avatar batter off to the side.
 */
(() => {
  const D = ARC.derby;
  if (!D) return;
  const PCx = p => {
    try {
      return wantsPink(p) ? '#FF2D87' : '#1F6BFF';
    } catch (_) {
      return '#1F6BFF';
    }
  };
  D.blurb = 'Ten pitches. Most home runs wins.';
  try {
    G.derby.blurb = D.blurb;
  } catch (e) {
    report(e);
  }
  D.how =
    'Swipe across the screen to swing as the ball reaches the plate. Swipe up and fast for more distance. Perfect timing is a home run. From pitch 4, hit it toward the 2X sign for double feet. Ten pitches; home-run feet add up.';
  D.rules = [
    'Most home-run feet wins',
    'Swipe to swing as the ball reaches the plate. Swipe up and fast to hit it farther',
    'PERFECT is a home run. A bit early pulls it to left field, a bit late pushes it to right field',
    'The first 3 pitches are slow and straight. Changeups and curves only show up after pitch 5 (the pitch name shows bottom right)',
  ];
  D.hud = undefined;
  D.init = function (S) {
    S.n = 0;
    S.pitch = null;
    S.wait = 1.4;
    S.hrs = 0;
    S.hit = null;
    S.hold = null;
    S.log = [];
    S.lastHit = null;
    S.fb = null;
  };
  D.newPitch = function (S) {
    const r = S.rnd();
    let kind = 's';
    if (S.n >= 5) kind = r < 0.34 ? 'f' : r < 0.67 ? 'c' : 'k';
    else if (S.n >= 3) kind = r < 0.5 ? 'f' : 's';
    const dur = { s: 1.35, f: 1.0, c: 1.45, k: 1.25 }[kind];
    S.pitch = {
      t: 0,
      wu: 1.15,
      dur,
      kind,
      swung: 0,
      brk: kind === 'k' ? (S.rnd() < 0.5 ? -1 : 1) : 0,
      zone: S.n >= 3 ? (S.rnd() < 0.5 ? -1 : 1) : null,
    };
  };
  /* swipe to swing: the bat goes the moment your finger travels, not when you lift it */
  D.down = function (S, p) {
    S.sw0 = p ? { x: p.x, y: p.y, t: S.t } : null;
    S.hold = null;
  };
  D.move = function (S, p) {
    const a = S.sw0;
    if (!a || !p) return;
    const dx = p.x - a.x,
      dy = p.y - a.y,
      d = Math.hypot(dx, dy);
    if (d > 1.2 && a.m == null) a.m = S.t;
    if (d < 6) return;
    S.sw0 = null;
    const t0 = a.m != null ? a.m : a.t,
      loft = Math.max(-1, Math.min(1, -dy / d)),
      spd = Math.min(1, d / Math.max(0.02, S.t - t0) / 260);
    /* judge timing from when the swipe started moving (plus a beat for the bat), not from when it crossed the trigger distance */ D.swing(
      S,
      loft,
      spd,
      Math.max(0, S.t - (t0 + 0.03)),
    );
  };
  D.up = function (S, p) {
    if (S.sw0 && S.pitch && !S.pitch.swung && !S.hit) S.fb = { txt: 'Swipe to swing', t: S.t, col: '#FFD60A' };
    S.sw0 = null;
  };
  D.swing = function (S, loft, spd, back) {
    loft = loft || 0;
    spd = spd || 0;
    back = Math.min(0.12, back || 0);
    const P = S.pitch;
    if (!P || P.swung || P.wu > 0 || S.hit) return;
    P.swung = 1;
    S.swingT = S.t;
    try {
      gnFx('whoosh', { vol: 0.5 });
    } catch (e) {
      report(e);
    }
    const e = P.t - back + 0.09 - P.dur,
      W = (S.n < 3 ? 0.46 : S.n < 6 ? 0.38 : 0.34) * (P.t - back + 0.09 - P.dur > 0 ? 1.15 : 1),
      q = Math.abs(e) / W,
      early = e < 0,
      R = S.rnd;
    if (q >= 1) {
      S.fb = { txt: early ? 'TOO EARLY' : 'TOO LATE', t: S.t, col: '#FFFFFF' };
      return;
    }
    let kind, dist;
    if (q < 0.5) {
      kind = 'hr';
      dist = Math.round(372 + (1 - q / 0.5) * 55 + R() * 18 + Math.max(0, loft) * 18 + spd * 14);
    } else if (q < 0.7) {
      if (R() < 0.7) {
        kind = 'hr';
        dist = Math.round(336 + R() * 28);
      } else {
        kind = 'fly';
        dist = Math.round(285 + R() * 35);
      }
    } else if (q < 0.84) {
      kind = early ? 'fly' : 'ground';
      dist = early ? Math.round(200 + R() * 70) : Math.round(70 + R() * 50);
    } else {
      kind = 'foul';
      dist = 0;
    }
    const T = { hr: 2.1, fly: 1.9, ground: 1.4, foul: 1.1 }[kind],
      apex = kind === 'hr' ? dist * 0.3 : kind === 'fly' ? dist * 0.4 : 0;
    if (q < 0.5) S.perf = (S.perf || 0) + 1;
    S.hs = q < 0.5 ? 0.09 : 0.04;
    S.shk = { t: S.t, a: kind === 'hr' ? 0.9 : 0.4 };
    S.hit = {
      kind,
      dist,
      t: 0,
      T,
      apex,
      q,
      side: early ? -1 : 1,
      ang: Math.max(-38, Math.min(38, (e / W) * 42 + (S.rnd() - 0.5) * 6)),
    };
    {
      const z = S.hit.ang < -8 ? -1 : S.hit.ang > 8 ? 1 : 0;
      S.hit.bonus = kind === 'hr' && P.zone != null && z === P.zone;
    }
    S.pend = {
      h: S.hit,
      at: S.t + Math.max(0.03, 0.1 - back),
      hs: S.hs + (q < 0.5 ? 0.05 : 0.03),
      shk: S.shk,
      q,
      fb: { txt: q < 0.5 ? 'PERFECT!' : early ? 'EARLY' : 'LATE', col: q < 0.5 ? '#FFD60A' : '#FFFFFF' },
    };
    S.hit = null;
    S.hs = 0;
    S.shk = null;
  };
  D.step = function (S, dt) {
    if (S.pend) {
      if (S.t >= S.pend.at) {
        const pd = S.pend,
          h = pd.h;
        S.pend = null;
        S.hit = h;
        if (S.pitch) S.pitch.done = 1;
        S.hs = pd.hs;
        S.shk = { t: S.t, a: (pd.shk ? pd.shk.a : 0.5) * 1.8 };
        S.fb = Object.assign({ t: S.t }, pd.fb);
        S.cfx = { t: S.t, q: pd.q, kind: h.kind, xy: S.bxy };
        try {
          gnFx('clack', { pitch: 0.85 + (1 - pd.q) * 0.4 });
          if (h.kind !== 'foul') gnFx('thunk', { pitch: 1.7, vol: 0.55 });
          gnImpact(h.kind === 'hr' ? 'win' : 'heavy');
        } catch (e) {
          report(e);
        }
        if (h.kind === 'hr') roar(3.2, 0.26);
        else if (h.kind !== 'foul') roar(1.4, 0.1);
      } else {
        if (S.pitch) S.pitch.t += dt;
        return;
      }
    }
    /* hit-stop: freeze a beat on contact so the crack lands */ if (S.hs > 0) {
      S.hs -= dt;
      return;
    }
    if (S.endT != null) {
      if (S.t - S.endT > 4) S.over = true;
      return;
    }
    if (S.hit) {
      const h = S.hit;
      h.t += dt;
      if (h.t > h.T + (h.kind === 'hr' ? 0.9 : 1.2)) {
        S.react = h.kind === 'hr' ? { k: 'hr', t: S.t } : null;
        if (h.kind === 'hr') {
          S.score += h.dist * (h.bonus ? 2 : 1);
          S.hrs++;
          S.best = Math.max(S.best || 0, h.dist);
          if (h.bonus) S.bon = (S.bon || 0) + 1;
        }
        S.log[S.n] = h.kind === 'hr' ? 'hr' : 'out';
        S.lastHit = h;
        S.hit = null;
        S.pitch = null;
        S.n++;
        S.wait = 1.5;
        if (S.n >= 10) S.endT = S.t;
      }
      return;
    }
    if (!S.pitch) {
      S.wait -= dt;
      if (S.wait <= 0 && S.n < 10) D.newPitch(S);
      return;
    }
    const P = S.pitch;
    if (P.wu > 0) {
      P.wu -= dt;
      return;
    }
    P.t += dt;
    if (P.t > P.dur + 0.45) {
      S.react = { k: 'strike', t: S.t };
      try {
        gnFx('thup', { vol: 0.7 });
      } catch (e) {
        report(e);
      }
      S.log[S.n] = 'out';
      S.pitch = null;
      S.n++;
      S.wait = 0.9;
      S.fb = { txt: P.swung ? 'STRIKE' : 'NO SWING', t: S.t, col: '#FFFFFF' };
      if (S.n >= 10) S.endT = S.t;
    }
  };
  const RES = { hr: 'Out of the park', fly: 'Out', ground: 'Out', foul: 'Foul' };
  function fire(c, t, x, y, s) {
    c.save();
    c.font = 'italic 900 ' + s + 'px Arial Black,Nunito,Arial,sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    const g = c.createLinearGradient(0, y - s / 2, 0, y + s / 2);
    g.addColorStop(0, '#FFF27A');
    g.addColorStop(0.45, '#FF9A1F');
    g.addColorStop(1, '#D8240E');
    c.lineWidth = s * 0.3;
    c.strokeStyle = '#5A0E06';
    c.strokeText(t, x, y);
    c.lineWidth = s * 0.12;
    c.strokeStyle = '#FFE08A';
    c.strokeText(t, x, y);
    c.fillStyle = g;
    c.fillText(t, x, y);
    c.restore();
  }
  function seam(c, x, y, r) {
    WII.ball(c, x, y, r, '#FFFFFF');
    c.strokeStyle = '#E5383B';
    c.lineWidth = Math.max(0.15, r * 0.09);
    c.beginPath();
    c.arc(x - r * 0.55, y, r * 0.75, -1, 1);
    c.stroke();
    c.beginPath();
    c.arc(x + r * 0.55, y, r * 0.75, Math.PI - 1, Math.PI + 1);
    c.stroke();
  }

  /* Units: U per 1 (feet at base). */
  function wiiShade(h, k) {
    try {
      const n = parseInt(h.slice(1), 16),
        f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
      return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join('');
    } catch (_) {
      return h;
    }
  }
  function wiiBatter(c, S, bx, base, U, sw0, sw, R, lerp, RUN) {
    let D = null,
      hb = 3;
    try {
      D = MII.data(me);
      hb = CH.get(me).hb || 0;
    } catch (e) {
      report(e);
    }
    if (!D) return;
    /* units: 100 = shoes to hair top. shoes 0-8, legs 8-37, pinstripe pants 36-43, jersey 42-66, hair 63-100 (36 wide) */
    const jer = PCx(me),
      hair = D.hair,
      skin = D.skin,
      hr = R && R.k === 'hr',
      sad = R && !hr,
      e = R ? S.t - R.t : 0,
      jump = hr ? Math.abs(Math.sin(e * 7)) * 7 * Math.max(0, 1 - e / 1.6) : 0,
      long = hb >= 1;
    const X = v => bx + v * U,
      Y = v => base - jump - v * U,
      pin = wiiShade(jer, -0.6),
      dk = v => wiiShade(jer, v);
    let tw = 0,
      hand = [12, 57],
      th = -12,
      ph = 50,
      stride = 0,
      dip = 0;
    if (S.hold && !sw0) {
      hand = [10, 60];
      th = -24;
      ph = 58;
      dip = 1;
    }
    if (sw0) {
      if (sw < 0.5) {
        const k = sw / 0.5;
        hand = [lerp(12, 21, k), lerp(57, 48, k)];
        th = lerp(-12, 10, k);
        ph = lerp(50, -4, k);
        tw = 4 * k;
        stride = 2 + Math.sin(k * Math.PI) * 2;
      } else {
        const k = (sw - 0.5) / 0.5;
        hand = [lerp(21, 3, k), lerp(48, 64, k)];
        th = lerp(10, 170, k);
        ph = lerp(-4, 62, k);
        tw = lerp(4, -4, k);
        stride = 2;
      }
    } else if (!R) ph += Math.sin(S.t * 3.8) * 4;
    {
      const Pp = S.pitch;
      if (Pp && !sw0 && !R) {
        const wu = Pp.wu > 0 ? 1 - Pp.wu / 1.15 : 1,
          ld = Pp.wu > 0 ? Math.max(0, (wu - 0.55) / 0.45) : Math.max(0, 1 - Pp.t / (Pp.dur * 0.6));
        stride = -ld * 3.5;
        dip = ld * 0.8;
        hand = [hand[0] - ld * 2, hand[1] + ld * 1.5];
        th -= ld * 10;
      }
    }
    /* after the follow-through, settle back into the stance */
    if (S.swingT != null && !R) {
      const bk = Math.max(0, Math.min(1, (S.t - S.swingT - 0.55) / 0.3));
      if (bk > 0 && S.t - S.swingT < 0.9) {
        const e2 = bk * bk * (3 - 2 * bk);
        hand = [lerp(hand[0], 12, e2), lerp(hand[1], 57, e2)];
        th = lerp(th, th > 90 ? 348 : -12, e2);
        ph = lerp(ph, 50, e2);
        tw = lerp(tw, 0, e2);
      }
    }
    if (hr) hand = null;
    else if (sad) {
      const sh = Math.sin(e * 9) * Math.max(0, 1 - e / 1.2);
      hand = [10 + sh, 52];
      th = -40 + sh * 6;
      ph = 30;
      tw = sh * 0.6;
    }
    let runL = null;
    if (RUN) {
      hand = null;
      const ph2 = S.t * 13;
      runL = Math.sin(ph2) * 6;
      stride = 0;
    }
    c.fillStyle = 'rgba(60,30,10,.28)';
    c.beginPath();
    c.ellipse(X(3), base - 0.5, 15 * U, 3 * U, 0, 0, 7);
    c.fill();
    /* pinstripe legs, knees bent toward the plate */
    const legP = (pts, w0, w1) => {
      const off = (k, f) => {
        const p = pts[k],
          q = pts[Math.min(k + 1, pts.length - 1)],
          r = pts[Math.max(k - 1, 0)],
          dx = q[0] - r[0],
          dy = q[1] - r[1],
          l = Math.hypot(dx, dy) || 1,
          w = w0 + ((w1 - w0) * k) / (pts.length - 1);
        return [p[0] - ((dy / l) * f * w) / 2, p[1] + ((dx / l) * f * w) / 2];
      };
      c.save();
      c.fillStyle = '#F3EFE6';
      c.beginPath();
      pts.forEach((_, k) => {
        const a = off(k, 1);
        k ? c.lineTo(X(a[0]), Y(a[1])) : c.moveTo(X(a[0]), Y(a[1]));
      });
      for (let k = pts.length - 1; k >= 0; k--) {
        const a = off(k, -1);
        c.lineTo(X(a[0]), Y(a[1]));
      }
      c.closePath();
      c.fill();
      c.clip();
      c.strokeStyle = pin;
      c.globalAlpha = 0.7;
      c.lineWidth = 0.55 * U;
      for (const f of [-0.6, -0.2, 0.2, 0.6]) {
        c.beginPath();
        pts.forEach((_, k) => {
          const a = off(k, f);
          k ? c.lineTo(X(a[0]), Y(a[1])) : c.moveTo(X(a[0]), Y(a[1]));
        });
        c.stroke();
      }
      c.globalAlpha = 1;
      const g = c.createLinearGradient(X(pts[0][0] - 4), 0, X(pts[0][0] + 4), 0);
      g.addColorStop(0, 'rgba(0,0,0,.18)');
      g.addColorStop(0.5, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(X(-20), Y(40), 40 * U, 40 * U);
      c.restore();
    };
    const shoe = (x, y) => {
      c.save();
      c.translate(X(x), Y(y));
      c.rotate(0.28);
      const L = 15 * U,
        Hh = 6.6 * U;
      c.fillStyle = 'rgba(0,0,0,.22)';
      c.beginPath();
      c.ellipse(1 * U, Hh * 0.55, L * 0.55, 1.6 * U, 0, 0, 7);
      c.fill();
      const sh = () => {
        c.beginPath();
        c.moveTo(-L * 0.42, Hh * 0.4);
        c.quadraticCurveTo(-L * 0.5, -Hh * 0.6, -L * 0.15, -Hh * 0.75);
        c.quadraticCurveTo(L * 0.25, -Hh * 0.85, L * 0.42, -Hh * 0.2);
        c.quadraticCurveTo(L * 0.6, Hh * 0.25, L * 0.45, Hh * 0.5);
        c.closePath();
      };
      const g = c.createLinearGradient(0, -Hh, 0, Hh);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(1, '#D9D6CF');
      c.fillStyle = g;
      sh();
      c.fill();
      c.save();
      sh();
      c.clip();
      c.strokeStyle = pin;
      c.lineWidth = 1.3 * U;
      c.lineCap = 'round';
      for (const dx of [-3.2, -0.8, 1.6]) {
        c.beginPath();
        c.moveTo((dx - 1.2) * U, Hh * 0.45);
        c.quadraticCurveTo((dx + 0.2) * U, -Hh * 0.1, (dx + 1.6) * U, -Hh * 0.8);
        c.stroke();
      }
      c.fillStyle = 'rgba(60,30,20,.55)';
      c.fillRect(-L * 0.6, Hh * 0.25, L * 1.2, Hh * 0.4);
      c.restore();
      c.strokeStyle = 'rgba(0,0,0,.3)';
      c.lineWidth = 0.35;
      sh();
      c.stroke();
      c.restore();
    };
    const bL = RUN
        ? [
            [-2, 30],
            [-2 - runL, 18],
            [0 - runL * 1.4, 8 + Math.max(0, runL) * 0.6],
          ]
        : hr
          ? [
              [-2.2, 30],
              [-2.2, 18],
              [-2.2, 8],
            ]
          : [
              [-2.1, 30],
              [1.6 + dip, 18.5],
              [-1.2, 8.5],
            ],
      fL = RUN
        ? [
            [2, 30],
            [2 + runL, 18],
            [4 + runL * 1.4, 7 + Math.max(0, -runL) * 0.6],
          ]
        : hr
          ? [
              [2.2, 30],
              [2.2, 18],
              [2.2, 7],
            ]
          : [
              [2.1, 30],
              [5.2 + dip + stride, 18],
              [2.6 + stride * 1.4, 6.5 + stride * 0.3],
            ];
    legP(bL, 4.6, 3.8);
    shoe(bL[2][0] + 2.5, bL[2][1] - 4.4);
    legP(fL, 4.6, 3.8);
    shoe(fL[2][0] + 3.8, fL[2][1] - 5.2);
    /* pinstripe pants block at the hips */
    c.save();
    c.fillStyle = '#F3EFE6';
    c.beginPath();
    c.moveTo(X(-7.5), Y(36));
    c.lineTo(X(7.5), Y(36));
    c.quadraticCurveTo(X(8.6), Y(31), X(5), Y(27.5));
    c.quadraticCurveTo(X(0), Y(26), X(-5), Y(27.5));
    c.quadraticCurveTo(X(-8.6), Y(31), X(-7.5), Y(36));
    c.fill();
    c.clip();
    c.strokeStyle = pin;
    c.globalAlpha = 0.7;
    c.lineWidth = 0.55 * U;
    for (let xx = -7.5; xx < 9; xx += 1.9) {
      c.beginPath();
      c.moveTo(X(xx), Y(36));
      c.lineTo(X(xx + 0.4), Y(26));
      c.stroke();
    }
    c.restore();
    const rd = Math.PI / 180,
      BL = 66,
      bd = [
        Math.cos(th * rd) * Math.cos(ph * rd) * BL,
        -Math.sin(ph * rd) * BL + Math.sin(th * rd) * Math.cos(ph * rd) * BL * 0.22,
      ];
    const bat = () => {
      if (!hand) return;
      const hx = X(hand[0]),
        hy = Y(hand[1]),
        len = Math.hypot(bd[0], bd[1]) * U,
        a = Math.atan2(bd[1], bd[0]);
      c.save();
      c.translate(hx, hy);
      c.rotate(a);
      const g = c.createLinearGradient(0, -3 * U, 0, 3 * U);
      g.addColorStop(0, '#F2D58E');
      g.addColorStop(0.5, '#D9A650');
      g.addColorStop(1, '#A06C28');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(-2 * U, -1.2 * U);
      c.lineTo(len * 0.5, -1.8 * U);
      c.lineTo(len, -4 * U);
      c.arc(len, 0, 4 * U, -Math.PI / 2, Math.PI / 2);
      c.lineTo(len * 0.5, 1.8 * U);
      c.lineTo(-2 * U, 1.2 * U);
      c.closePath();
      c.fill();
      c.restore();
    };
    const away = th > 40 && th < 140;
    if (away) bat();
    /* jersey: rounded box, narrower at the shoulders, shaded */
    const tx = tw;
    c.save();
    c.translate(X(0), Y(34));
    c.rotate(0.07);
    c.translate(-X(0), -Y(34));
    const tg = c.createLinearGradient(X(-11), 0, X(11), 0);
    tg.addColorStop(0, dk(-0.35));
    tg.addColorStop(0.35, dk(-0.08));
    tg.addColorStop(0.75, jer);
    tg.addColorStop(1, dk(0.12));
    c.fillStyle = tg;
    c.beginPath();
    c.moveTo(X(-9.5), Y(34));
    c.lineTo(X(9.5), Y(34));
    c.lineTo(X(10 + tx), Y(51));
    c.quadraticCurveTo(X(9.6 + tx), Y(56), X(5 + tx), Y(56));
    c.lineTo(X(-5 + tx), Y(56));
    c.quadraticCurveTo(X(-9.6 + tx), Y(56), X(-10 + tx), Y(51));
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(0,0,0,.18)';
    c.fillRect(X(-9.5), Y(35.4), 19 * U, 1.4 * U);
    c.restore();
    const hx = X(1 + tx * 0.6),
      hy = Y(sad ? 50 : 52.5);
    c.save();
    c.translate(hx, hy);
    c.rotate(sad ? 0.2 : 0.06);
    c.scale(0.92, 0.92);
    const hg = c.createRadialGradient(-5 * U, -34 * U, 2 * U, 0, -22 * U, 32 * U);
    hg.addColorStop(0, wiiShade(hair, 0.4));
    hg.addColorStop(0.6, wiiShade(hair, 0.08));
    hg.addColorStop(1, wiiShade(hair, -0.22));
    c.fillStyle = hg;
    c.beginPath();
    if (long) {
      c.moveTo(-11 * U, 1 * U);
      c.bezierCurveTo(-15 * U, -2 * U, -16.5 * U, -14 * U, -16.5 * U, -26 * U);
      c.bezierCurveTo(-16.5 * U, -41 * U, -9 * U, -47.5 * U, 0, -47.5 * U);
      c.bezierCurveTo(9 * U, -47.5 * U, 16.5 * U, -41 * U, 16.5 * U, -26 * U);
      c.bezierCurveTo(16.5 * U, -14 * U, 15 * U, -2 * U, 11 * U, 1 * U);
      c.quadraticCurveTo(0, 4 * U, -11 * U, 1 * U);
    } else {
      c.fillStyle = skin;
      c.ellipse(0, -3 * U, 9 * U, 4 * U, 0, 0, 7);
      c.fill();
      c.fillStyle = hg;
      c.beginPath();
      c.moveTo(-14 * U, -4 * U);
      c.quadraticCurveTo(-17 * U, -18 * U, -16 * U, -30 * U);
      c.quadraticCurveTo(-14.5 * U, -45 * U, 0, -45.5 * U);
      c.quadraticCurveTo(14.5 * U, -45 * U, 16 * U, -30 * U);
      c.quadraticCurveTo(17 * U, -18 * U, 14 * U, -4 * U);
      c.quadraticCurveTo(0, -8 * U, -14 * U, -4 * U);
    }
    c.fill();
    c.restore();
    /* the round glove */
    const glove = (x, y, r) => {
      const g = c.createRadialGradient(x - 1.6 * U, y - 1.8 * U, 0.5 * U, x, y, r * U);
      g.addColorStop(0, dk(0.5));
      g.addColorStop(0.45, jer);
      g.addColorStop(1, dk(-0.4));
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r * U, 0, 7);
      c.fill();
    };
    if (hand) {
      if (!away) bat();
      glove(X(hand[0]), Y(hand[1]), 6);
    } else if (RUN) {
      glove(X(-9 + runL), Y(42), 4.4);
      glove(X(12 - runL), Y(44), 4.4);
    } else if (hr) {
      glove(X(-15), Y(90), 5.2);
      glove(X(16), Y(92), 5.2);
    } else {
      glove(X(-11.5), Y(40), 5);
      glove(X(11.5), Y(39), 5);
    }
    if (hr && !RUN) {
      c.save();
      c.translate(X(14), base - 1);
      c.rotate(0.12);
      c.fillStyle = '#D9A650';
      c.fillRect(0, -1.4 * U, 40 * U, 2.8 * U);
      c.restore();
    }
  }
  /* Set, leg kick, stride, over-the-top throw, follow-through. */
  function wiiPitcher(c, S, x, base, U, P) {
    let D = null;
    try {
      D = MII.data(other(me));
    } catch (e) {
      report(e);
    }
    if (!D) return;
    const jer = PCx(other(me)),
      pin = wiiShade(jer, -0.6),
      X = v => x + v * U,
      Y = v => base - v * U,
      L = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
    const wu = P && P.wu > 0 ? 1 - P.wu / 1.15 : 0,
      rel = P && !(P.wu > 0) ? P.t : -1;
    /*
     * poses in body units (100 tall): glove hand (mitt, her right of screen = our left), throwing
     * hand, knee lift, lean, stride
     */
    let mitt = [-7, 44],
      hand = [7, 44],
      lift = 0,
      lean = 0,
      stride = 0,
      ball = true;
    if (P && P.wu > 0) {
      if (wu < 0.3) {
        const k = wu / 0.3;
        mitt = [L(-7, -2, k), L(44, 58, k)];
        hand = [L(7, 2, k), L(44, 58, k)];
      } else if (wu < 0.7) {
        const k = (wu - 0.3) / 0.4;
        mitt = [-2, 58];
        hand = [2, 58];
        lift = Math.sin((k * Math.PI) / 2) * 14;
        lean = -0.06 * k;
      } else {
        const k = (wu - 0.7) / 0.3;
        mitt = [L(-2, -14, k), L(58, 54, k)];
        hand = [L(2, 16, k), L(58, 72, k)];
        lift = L(14, 0, k);
        stride = k * 4;
        lean = L(-0.06, 0.02, k);
      }
    } else if (rel >= 0 && rel < 0.6) {
      const k = Math.min(1, rel / 0.18);
      mitt = [-12, 46];
      hand = [L(16, -6, k), L(72, 34, k)];
      stride = 4;
      lean = L(0.02, 0.16, k);
      ball = false;
      lift = rel > 0.2 ? Math.min(8, (rel - 0.2) * 40) : 0;
    } else if (rel >= 0.6) {
      ball = false;
    }
    c.fillStyle = 'rgba(60,30,10,.25)';
    c.beginPath();
    c.ellipse(X(0), base, 13 * U, 2.6 * U, 0, 0, 7);
    c.fill();
    c.save();
    c.translate(X(0), Y(8));
    c.rotate(lean);
    c.translate(-X(0), -Y(8));
    /* legs: front view, pinstripes; her left leg (screen right) lifts for the kick */
    const leg = (lx, top, bot, lifted) => {
      const y0 = Y(top),
        y1 = Y(bot);
      c.fillStyle = '#F3EFE6';
      c.beginPath();
      c.roundRect(X(lx - 2.6), y0, 5.2 * U, y1 - y0, 2 * U);
      c.fill();
      c.save();
      c.clip();
      c.strokeStyle = pin;
      c.globalAlpha = 0.7;
      c.lineWidth = 0.6 * U;
      for (const dx of [-1.6, -0.5, 0.6, 1.7]) {
        c.beginPath();
        c.moveTo(X(lx + dx), y0);
        c.lineTo(X(lx + dx), y1);
        c.stroke();
      }
      c.restore();
      c.fillStyle = '#FBFAF6';
      c.strokeStyle = 'rgba(0,0,0,.3)';
      c.lineWidth = 0.3;
      c.beginPath();
      c.ellipse(X(lx), y1 + 0.4 * U, 4.4 * U, 2.6 * U, 0, 0, 7);
      c.fill();
      c.stroke();
      c.fillStyle = pin;
      c.fillRect(X(lx - 2.4), y1 - 0.3 * U, 4.8 * U, 1 * U);
    };
    leg(-3.2 - stride * 0.4, 31, 4, 0);
    leg(3.2 + stride, 31, 4 + lift, 1);
    c.fillStyle = '#F3EFE6';
    c.beginPath();
    c.roundRect(X(-7.5), Y(36), 15 * U, 9 * U, 3 * U);
    c.fill();
    /* jersey */
    const tg = c.createLinearGradient(X(-10), 0, X(10), 0);
    tg.addColorStop(0, wiiShade(jer, -0.25));
    tg.addColorStop(0.5, jer);
    tg.addColorStop(1, wiiShade(jer, -0.15));
    c.fillStyle = tg;
    c.beginPath();
    c.moveTo(X(-9.5), Y(34));
    c.lineTo(X(9.5), Y(34));
    c.lineTo(X(10), Y(51));
    c.quadraticCurveTo(X(9.6), Y(56), X(5), Y(56));
    c.lineTo(X(-5), Y(56));
    c.quadraticCurveTo(X(-9.6), Y(56), X(-10), Y(51));
    c.closePath();
    c.fill();
    if (D.F && D.F.complete && D.F.naturalWidth) {
      const hw = 34 * U,
        hh = (hw * 194) / 172;
      c.drawImage(D.F, X(0) - hw / 2, Y(54) - hh * 0.93, hw, hh);
    }
    c.restore();
    /* hands float: brown mitt and a bare throwing hand with the ball */
    c.fillStyle = '#8B4F22';
    c.beginPath();
    c.ellipse(X(mitt[0]), Y(mitt[1]), 4.4 * U, 4.8 * U, 0, 0, 7);
    c.fill();
    c.fillStyle = '#5E3214';
    c.beginPath();
    c.ellipse(X(mitt[0]), Y(mitt[1]) + 0.4 * U, 2.4 * U, 2.6 * U, 0, 0, 7);
    c.fill();
    c.fillStyle = D.skin;
    c.beginPath();
    c.arc(X(hand[0]), Y(hand[1]), 3.4 * U, 0, 7);
    c.fill();
    if (ball && P) {
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(X(hand[0] + 1.6), Y(hand[1] + 1.6), 1.6 * U, 0, 7);
      c.fill();
    }
  }

  function fieldCam(c, S, H) {
    const h = S.hit,
      u = Math.min(1, (h.t - 0.0) / h.T),
      i = WII.img('bg_baseball');
    const P2 = (fx, fy) => {
        const k = 1 / (1 + Math.max(-20, fy) / 150);
        return [50 + fx * 0.72 * k, H * 0.98 - H * 0.72 * (1 - 1 / (1 + Math.max(-20, fy) / 170))];
      },
      hs = fy => 0.25 / (1 + fy / 150);
    const sky = c.createLinearGradient(0, 0, 0, H * 0.3);
    sky.addColorStop(0, '#5FA8F0');
    sky.addColorStop(1, '#BFE3FF');
    c.fillStyle = sky;
    c.fillRect(0, 0, 100, H);
    const wallY = P2(0, 400)[1];
    if (i) {
      const iw = i.naturalWidth;
      c.drawImage(i, 0, 330, iw, 320, -6, 0, 112, wallY);
    }
    c.fillStyle = '#1D4E8F';
    c.fillRect(0, wallY - 4, 100, 4);
    c.fillStyle = '#FFD21F';
    c.fillRect(0, wallY - 4.5, 100, 0.6);
    c.fillStyle = '#4FA23A';
    c.fillRect(0, wallY, 100, H);
    for (let fy = 0; fy < 400; fy += 40) {
      const a = P2(0, fy)[1],
        b = P2(0, fy + 20)[1];
      c.fillStyle = 'rgba(255,255,255,.07)';
      c.fillRect(0, b, 100, a - b);
    }
    /* infield dirt diamond, foul lines, bases, mound */
    const pt = (x, y) => P2(x, y);
    c.fillStyle = '#C8935A';
    c.beginPath();
    [
      [0, -12],
      [75, 60],
      [0, 150],
      [-75, 60],
    ].forEach(([x, y], k) => {
      const q = pt(x, y);
      k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]);
    });
    c.closePath();
    c.fill();
    c.fillStyle = '#4FA23A';
    c.beginPath();
    [
      [0, 14],
      [52, 64],
      [0, 112],
      [-52, 64],
    ].forEach(([x, y], k) => {
      const q = pt(x, y);
      k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]);
    });
    c.closePath();
    c.fill();
    c.strokeStyle = '#fff';
    c.lineWidth = 0.6;
    for (const sg of [-1, 1]) {
      const a = pt(0, 0),
        b = pt(sg * 300, 300);
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
    }
    const m = pt(0, 60);
    c.fillStyle = '#C8935A';
    c.beginPath();
    c.ellipse(m[0], m[1], 5, 1.8, 0, 0, 7);
    c.fill();
    for (const [x, y] of [
      [0, 0],
      [64, 64],
      [0, 128],
      [-64, 64],
    ]) {
      const q = pt(x, y);
      c.fillStyle = '#fff';
      c.fillRect(q[0] - 1.1, q[1] - 0.6, 2.2, 1.2);
    }
    /* the ball */
    const ang = ((h.ang * Math.PI) / 180) * 0.9,
      d = h.dist * u,
      fx = Math.sin(ang) * d,
      fy = Math.cos(ang) * d,
      ht = h.kind === 'ground' ? Math.abs(Math.sin(u * Math.PI * 3)) * (1 - u) * 6 : h.apex * 4 * u * (1 - u),
      g = P2(fx, fy),
      sc = hs(fy);
    c.fillStyle = 'rgba(0,0,0,.3)';
    c.beginPath();
    c.ellipse(g[0], g[1], Math.max(0.6, sc * 14), Math.max(0.25, sc * 5), 0, 0, 7);
    c.fill();
    for (let k = 1; k < 5; k++) {
      const u2 = Math.max(0, u - k * 0.035),
        d2 = h.dist * u2,
        f2 = [Math.sin(ang) * d2, Math.cos(ang) * d2],
        h2 = h.kind === 'ground' ? 0 : h.apex * 4 * u2 * (1 - u2),
        q = P2(f2[0], f2[1]);
      c.fillStyle = `rgba(255,255,255,${0.4 - k * 0.08})`;
      c.beginPath();
      c.arc(q[0], q[1] - h2 * hs(f2[1]) * 4.2, Math.max(0.6, sc * 10), 0, 7);
      c.fill();
    }
    seam(c, g[0], g[1] - ht * sc * 4.2, Math.max(0.8, sc * 12));
    if (u < 1) {
      c.save();
      c.font = mgFont(3, 900);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const tt = Math.round(d) + ' FT',
        w = c.measureText(tt).width + 4,
        yy = g[1] - ht * sc * 4.2 - 6;
      c.fillStyle = 'rgba(20,30,60,.82)';
      c.beginPath();
      c.roundRect(g[0] - w / 2, yy - 2.7, w, 5.4, 2.7);
      c.fill();
      c.fillStyle = '#fff';
      c.fillText(tt, g[0], yy + 0.1);
      c.restore();
    } else {
      WII.bigText(c, 'Out', 50, H * 0.3, 11, '#FFFFFF', '#9BB4D6');
      WII.bigText(c, h.dist + ' FT', 50, H * 0.3 + 12, 6, '#FFFFFF', '#9BB4D6');
    }
  }

  function results(c, S, H) {
    const e = Math.min(1, (S.t - S.endT) / 0.5),
      hr = S.hrs,
      M =
        hr >= 10
          ? ['PLATINUM', '#E8F1FF', '#6F8DB8']
          : hr >= 8
            ? ['GOLD', '#FFE36B', '#C99A12']
            : hr >= 6
              ? ['SILVER', '#F2F4F8', '#A9B0BC']
              : hr >= 4
                ? ['BRONZE', '#F0B27A', '#A8662E']
                : null;
    c.fillStyle = `rgba(8,14,34,${0.7 * e})`;
    c.fillRect(0, 0, 100, H);
    c.save();
    c.globalAlpha = e;
    const y0 = H * 0.22;
    c.fillStyle = 'rgba(255,255,255,.96)';
    c.beginPath();
    c.roundRect(10, y0, 80, H * 0.5, 5);
    c.fill();
    c.strokeStyle = '#1E64C8';
    c.lineWidth = 1;
    c.stroke();
    c.fillStyle = '#1E64C8';
    c.beginPath();
    c.roundRect(10, y0, 80, 11, [5, 5, 0, 0]);
    c.fill();
    c.font = mgFont(4.4, 900);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#fff';
    c.fillText('RESULTS', 50, y0 + 5.7);
    c.fillStyle = '#1E2233';
    c.font = mgFont(3.4, 800);
    c.fillText('Home runs', 50, y0 + 18);
    c.font = mgFont(9, 900);
    c.fillStyle = '#1E64C8';
    c.fillText(String(hr), 50, y0 + 27);
    c.font = mgFont(3.2, 800);
    c.fillStyle = '#4A5068';
    c.fillText(S.score.toLocaleString() + ' FT total', 50, y0 + 35);
    c.font = mgFont(3, 800);
    c.fillStyle = '#1E2233';
    c.fillText('Longest homer  ' + (S.best ? S.best + ' FT' : 'none'), 50, y0 + 44);
    c.fillText('Perfect swings  ' + (S.perf || 0) + ' of 10', 50, y0 + 50);
    if (S.bon) c.fillText('2X homers  ' + S.bon, 50, y0 + 56);
    {
      const nx =
        hr < 4 ? [4, 'bronze'] : hr < 6 ? [6, 'silver'] : hr < 8 ? [8, 'gold'] : hr < 10 ? [10, 'platinum'] : null;
      if (nx) {
        c.font = mgFont(2.8, 800);
        c.fillStyle = '#1E64C8';
        c.fillText(`${nx[0] - hr} more for ${nx[1]}`, 50, y0 + (S.bon ? 62 : 57));
      }
    }
    const my = y0 + H * 0.5 - 20,
      pop = 1 + Math.max(0, 0.3 - (S.t - S.endT - 0.5)) * 1.2;
    if (M) {
      c.save();
      c.translate(50, my);
      c.scale(pop, pop);
      c.fillStyle = '#D7263D';
      c.beginPath();
      c.moveTo(-6, -14);
      c.lineTo(-2, -4);
      c.lineTo(2, -4);
      c.lineTo(6, -14);
      c.closePath();
      c.fill();
      const g = c.createRadialGradient(-2.5, -2.5, 1, 0, 0, 9);
      g.addColorStop(0, M[1]);
      g.addColorStop(1, M[2]);
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 2, 8.5, 0, 7);
      c.fill();
      c.strokeStyle = M[2];
      c.lineWidth = 1;
      c.stroke();
      c.fillStyle = '#fff';
      c.beginPath();
      for (let j = 0; j < 10; j++) {
        const rr = j % 2 ? 1.8 : 4.2,
          aa = -Math.PI / 2 + (j * Math.PI) / 5;
        c.lineTo(Math.cos(aa) * rr, 2 + Math.sin(aa) * rr);
      }
      c.closePath();
      c.fill();
      c.restore();
      c.font = mgFont(3.6, 900);
      c.fillStyle = M[2];
      c.fillText(M[0] + ' MEDAL', 50, my + 15);
    } else {
      c.font = mgFont(3.6, 900);
      c.fillStyle = '#4A5068';
      c.fillText('3 home runs earns a medal', 50, my + 4);
    }
    c.restore();
  }

  function roar(len, vol) {
    try {
      if (GN_SND.muted) return;
      const A = window.__gnAC || (window.__gnAC = new (window.AudioContext || window.webkitAudioContext)()),
        t = A.currentTime,
        n = A.sampleRate * len,
        b = A.createBuffer(1, n, A.sampleRate),
        d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const src = A.createBufferSource();
      src.buffer = b;
      const f = A.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 900;
      f.Q.value = 0.6;
      const g = A.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol || 0.22, t + 0.35);
      g.gain.linearRampToValueAtTime(0, t + len);
      src.connect(f);
      f.connect(g);
      g.connect(A.destination);
      src.start(t);
      src.stop(t + len);
    } catch (e) {
      report(e);
    }
  }

  function balls(c, S) {
    const pan = (x, y, w, h) => {
      c.fillStyle = 'rgba(20,24,40,.78)';
      c.beginPath();
      c.roundRect(x, y, w, h, 2);
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,.55)';
      c.lineWidth = 0.4;
      c.stroke();
    };
    pan(4, 15, 46, 6.6);
    for (let i = 0; i < 10; i++) {
      const x = 7.8 + i * 4.2,
        y = 18.3,
        h = (S.log || [])[i];
      if (h === 'hr') {
        c.fillStyle = '#FFC21F';
        c.strokeStyle = '#C27A00';
        c.lineWidth = 0.25;
        c.beginPath();
        for (let j = 0; j < 10; j++) {
          const rr = j % 2 ? 0.8 : 1.8,
            aa = -Math.PI / 2 + (j * Math.PI) / 5;
          c.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr);
        }
        c.closePath();
        c.fill();
        c.stroke();
      } else {
        WII.ball(c, x, y, 1.5, h === 'out' ? '#9AA3B5' : '#FFFFFF');
        c.strokeStyle = 'rgba(0,0,0,.2)';
        c.lineWidth = 0.2;
        c.beginPath();
        c.arc(x, y, 1.5, 0, 7);
        c.stroke();
      }
    }
    pan(56, 15, 40, 6.6);
    c.textBaseline = 'middle';
    c.font = mgFont(2.6, 900);
    c.textAlign = 'left';
    c.fillStyle = '#FFD21F';
    c.fillText(`PITCH ${Math.min(10, S.n + 1)}/10`, 58.5, 18.4);
    c.font = mgFont(3.4, 900);
    c.textAlign = 'right';
    c.fillStyle = '#FFFFFF';
    {
      const lv = S.hit && S.hit.kind !== 'foul' && S.liveFt != null;
      c.fillStyle = lv ? '#FFD21F' : '#FFFFFF';
      c.fillText((lv ? S.liveFt : S.score).toLocaleString() + ' FT', 94, 18.4);
    }
  }
  function batView(c, S, H) {
    const B = WII.bg(c, H, 'bg_baseball', '#6FB7EE'),
      Y = B.Y,
      plate = Y(0.83),
      mound = Y(0.565),
      zx = 50,
      zy = plate - 16,
      P = S.pitch;
    const sby = Y(0.385);
    c.save();
    c.font = mgFont(3.4, 900);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#FFD21F';
    const ZP = P && P.zone != null ? P.zone : S.hit && S.lastP && S.lastP.zone != null ? S.lastP.zone : null;
    c.fillText(ZP != null ? `2X FEET: ${['LEFT', 'CENTER', 'RIGHT'][ZP + 1]} FIELD` : 'HOME RUN DERBY', 50, sby - 1.8);
    c.font = mgFont(2.6, 800);
    c.fillStyle = '#fff';
    c.fillText(S.hrs ? `${S.hrs} HOME RUN${S.hrs === 1 ? '' : 'S'}` : 'GOOD LUCK', 50, sby + 2.8);
    c.restore();
    if (ZP != null) {
      const zx2 = 50 + ZP * 31,
        zy2 = Y(0.455),
        pu = 0.5 + 0.5 * Math.sin(performance.now() / 180);
      c.save();
      c.fillStyle = `rgba(255,210,31,${0.75 + 0.25 * pu})`;
      c.strokeStyle = '#7A4A00';
      c.lineWidth = 0.5;
      c.beginPath();
      c.roundRect(zx2 - 5, zy2 - 3, 10, 6, 2);
      c.fill();
      c.stroke();
      c.font = mgFont(3.6, 900);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#5A2E00';
      c.fillText('2X', zx2, zy2 + 0.2);
      c.restore();
    }
    wiiPitcher(c, S, 50, mound + 1.5, 0.26, P);
    if ((P && !(P.wu > 0) && P.t < 2.2) || (S.hit && S.hit.t < 1.6 && S.lastP)) {
      const LP = P && !(P.wu > 0) ? P : S.lastP;
      if (LP) {
        S.lastP = LP;
        const nm = { s: 'Straight', f: 'Fastball', c: 'Changeup', k: 'Curveball' }[LP.kind],
          mph = LP.mph || (LP.mph = Math.round({ s: 68, f: 88, c: 66, k: 74 }[LP.kind] + S.rnd() * 5));
        c.save();
        c.font = 'italic 900 5.2px Arial Rounded MT Bold,Nunito,Arial,sans-serif';
        c.textAlign = 'right';
        c.textBaseline = 'alphabetic';
        c.lineJoin = 'round';
        c.lineWidth = 1.3;
        c.strokeStyle = '#123A66';
        c.fillStyle = '#8FDBFF';
        c.strokeText(nm, 96, H * 0.86);
        c.fillText(nm, 96, H * 0.86);
        c.strokeText(mph + ' mph', 96, H * 0.86 + 6.2);
        c.fillText(mph + ' mph', 96, H * 0.86 + 6.2);
        c.restore();
      }
    }
    /* strike box */

    if (P && !P.done && !(P.wu > 0) && P.t < P.dur + 0.3) {
      const e = Math.min(1, P.t / P.dur),
        ex = Math.pow(e, 1.25),
        dx = P.brk * 7 * Math.sin(Math.min(1, e) * Math.PI) * (1 - e * 0.35),
        x = zx + dx * (1 - ex * 0.2),
        y = mound - 15 + (zy - 1.5 - (mound - 15)) * ex,
        r = 1.4 + ex * 2.6,
        gyy = mound + (plate + 2 - mound) * ex;
      S.bxy = [x, y, r];
      c.fillStyle = 'rgba(0,0,0,.25)';
      c.beginPath();
      c.ellipse(x, gyy, r * 1.1, r * 0.35, 0, 0, 7);
      c.fill();
      if (P.kind === 'f' && e < 0.95) {
        c.strokeStyle = 'rgba(255,255,255,.45)';
        c.lineWidth = r * 0.9;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x, y - r * 2.2);
        c.lineTo(x, y - r * 0.3);
        c.stroke();
      }
      seam(c, x, y, r);
    }
    if (S.hit && S.hit.kind !== 'foul') {
      const h = S.hit,
        u = Math.min(1, h.t / h.T),
        hy = Y(0.49),
        k = 60,
        d = h.dist * u,
        sc = k / (k + d),
        hft = h.kind === 'ground' ? Math.abs(Math.sin(u * Math.PI * 3)) * (1 - u) * 6 : h.apex * 4 * u * (1 - u),
        x = zx + (h.ang / 40) * 44 * (1 - sc),
        gy = hy + (zy + 4 - hy) * sc,
        y = gy - hft * sc * 0.9 - (1 - u) * 0,
        r = Math.max(0.55, 3.3 * sc);
      c.fillStyle = 'rgba(0,0,0,' + (0.25 * sc + 0.08) + ')';
      c.beginPath();
      c.ellipse(x, gy, r * 1.2, r * 0.4, 0, 0, 7);
      c.fill();
      if (!(h.kind === 'hr' && u >= 1)) seam(c, x, y, r);
      S.liveFt = u < 1 ? Math.round(d) : null;
      if (h.kind === 'hr' && u > 0.8) {
        const fk = Math.min(1, (h.t - h.T * 0.8) / 1.2);
        for (let j = 0; j < 3; j++) {
          const fx = x + (j - 1) * 16,
            fy = hy - 16 - j * 5,
            rr = 4 + fk * 10;
          c.save();
          c.globalAlpha = Math.max(0, 1 - fk);
          for (let i = 0; i < 10; i++) {
            const an = i * 0.628;
            c.strokeStyle = ['#FFD60A', '#FF2D87', '#7FE3FF'][j];
            c.lineWidth = 0.9;
            c.beginPath();
            c.moveTo(fx + Math.cos(an) * rr * 0.4, fy + Math.sin(an) * rr * 0.4);
            c.lineTo(fx + Math.cos(an) * rr, fy + Math.sin(an) * rr);
            c.stroke();
          }
          c.restore();
        }
      }
      if (u >= 1 && h.kind !== 'hr') {
        WII.bigText(c, RES[h.kind], 50, H * 0.3, 10, '#FFFFFF', '#9BB4D6');
        WII.bigText(c, h.dist + ' FT', 50, H * 0.3 + 12, 6, '#FFFFFF', '#9BB4D6');
      }
      if (h.kind === 'hr' && u >= 0.72) {
        fire(c, h.bonus ? '2X! Out of the park' : 'Out of the park', 50, H * 0.185, h.bonus ? 10 : 11);
        WII.bigText(c, h.dist + ' FT', 50, H * 0.185 + 12, 6.5, '#FFFFFF', '#9BB4D6');
      }
    }
    /* foul ball flies off to the side */
    if (S.hit && S.hit.kind === 'foul') {
      const h = S.hit,
        u = Math.min(1, h.t / h.T),
        x = zx + h.side * u * 75,
        y = zy - Math.sin(u * Math.PI * 0.6) * 50,
        r = 3.2 * (1 - u * 0.7);
      if (u < 1) seam(c, x, y, r);
    }
    const bx = 29,
      base = Math.min(H - 2, plate + 19),
      U = 0.74,
      HT = S.hit && S.hit.kind !== 'foul' && S.hit.t > 0.75 ? { k: S.hit.kind, t: S.t - S.hit.t + 0.75 } : null,
      R = HT || (S.react && S.t - S.react.t < 1.6 && !P && !S.hit ? S.react : null);
    const sw0 = S.swingT != null && S.t - S.swingT < 0.9 ? Math.min(1, (S.t - S.swingT) / 0.22) : 0,
      sw = sw0 ? 1 - Math.pow(1 - sw0, 2.2) : 0,
      lerp = (a, b2, k) => a + (b2 - a) * k;
    const RUN = S.hit && S.hit.kind !== 'foul' && S.hit.t > 0.45 ? S.hit.t - 0.45 : 0;
    if (RUN) {
      c.save();
      c.translate(bx + 10, base - 0.5);
      c.rotate(0.18);
      c.fillStyle = '#D9A650';
      c.fillRect(0, -1.2, 34, 2.4);
      c.restore();
    }
    wiiBatter(
      c,
      S,
      bx + RUN * 30,
      base - RUN * 3,
      U * (1 - Math.min(0.25, RUN * 0.08)),
      RUN ? 0 : sw0,
      RUN ? 0 : sw,
      RUN ? null : R,
      lerp,
      RUN,
    );
    if (!S.n && !S.hit && !(P && P.swung) && (!P || P.wu > 0 || P.t < P.dur * 0.6)) {
      /* first pitch only: a clear coach card with a moving swipe arrow */ const yy = H * 0.945,
        tt = (performance.now() % 1300) / 1300,
        ax = 28 + tt * 44;
      c.save();
      c.fillStyle = 'rgba(12,22,48,.78)';
      c.beginPath();
      c.roundRect(14, yy - 7.5, 72, 17, 4);
      c.fill();
      c.font = mgFont(4.4, 900);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#FFD21F';
      c.fillText('Swipe across to swing', 50, yy - 2.4);
      c.font = mgFont(2.9, 800);
      c.fillStyle = '#fff';
      c.fillText('when the ball reaches the plate', 50, yy + 2.6);
      c.globalAlpha = Math.min(1, tt * 4) * (1 - Math.max(0, tt - 0.8) * 5);
      c.strokeStyle = '#FFD21F';
      c.lineWidth = 1.2;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(24, yy + 6.6);
      c.lineTo(ax, yy + 6.6);
      c.stroke();
      c.beginPath();
      c.moveTo(ax - 2, yy + 5);
      c.lineTo(ax + 0.4, yy + 6.6);
      c.lineTo(ax - 2, yy + 8.2);
      c.stroke();
      c.restore();
    }
    if (S.n === 3 && P && !P.swung && !S.hit && (P.wu > 0 || P.t < P.dur * 0.6)) {
      const yy = H * 0.945;
      c.save();
      c.fillStyle = 'rgba(12,22,48,.78)';
      c.beginPath();
      c.roundRect(6, yy - 7.5, 88, 15, 4);
      c.fill();
      c.font = mgFont(3.6, 900);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#FFD21F';
      c.fillText('Aim for the 2X sign', 50, yy - 2.6);
      c.font = mgFont(2.7, 800);
      c.fillStyle = '#fff';
      c.fillText('Swing a bit early to pull left, a bit late to go right', 50, yy + 2.6);
      c.restore();
    }
    if (S.hit && S.hit.kind === 'foul' && S.hit.t > 0.5)
      WII.bigText(c, 'FOUL BALL', 50, H * 0.3, 9, '#FFFFFF', '#9BB4D6');
  }

  D.draw = function (c, S, t) {
    const H = S.H;
    const sk = S.shk && S.t - S.shk.t < 0.18 ? S.shk.a * (1 - (S.t - S.shk.t) / 0.18) : 0;
    if (sk) {
      c.save();
      c.translate((Math.random() - 0.5) * 2 * sk, (Math.random() - 0.5) * 2 * sk);
    }
    try {
      if (S.hit && (S.hit.kind === 'fly' || S.hit.kind === 'ground') && S.hit.t > 0.6) fieldCam(c, S, H);
      else batView(c, S, H);
      balls(c, S);
      if (S.endT != null) {
        results(c, S, S.H);
        return;
      }
      const F = S.fb;
      if (F && S.t - F.t < 1.1 && true) {
        const a = S.t - F.t;
        c.save();
        c.globalAlpha = Math.min(1, (1.1 - a) * 4);
        WII.bigText(
          c,
          F.txt,
          F.txt.length > 11 ? 50 : 66,
          (F.txt.length > 11 ? H * 0.72 : H * 0.62) - a * 4,
          F.txt.length > 8 ? 7.4 : 9,
          F.col,
          F.col === '#FFD60A' ? '#F08A12' : '#9BB4D6',
        );
        c.restore();
      }
    } finally {
      if (sk) c.restore();
    }
  };
})();
/* contact burst on the ball */
(() => {
  const D = ARC.derby;
  if (!D) return;
  const d0 = D.draw;
  D.draw = function (c, S, t) {
    d0.call(this, c, S, t);
    const F = S.cfx;
    if (!F || !F.xy || S.t - F.t > 0.24) return;
    const k = (S.t - F.t) / 0.24,
      [x, y] = F.xy,
      big = F.kind === 'hr',
      R0 = (big ? 11 : 7) * (0.6 + k * 0.8);
    c.save();
    c.globalAlpha = 1 - k;
    c.translate(x, y);
    c.fillStyle = big ? '#FFE14A' : '#FFFFFF';
    c.beginPath();
    for (let j = 0; j < 18; j++) {
      const rr = j % 2 ? R0 * 0.42 : R0,
        an = (j * Math.PI) / 9 + 0.2;
      c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr);
    }
    c.closePath();
    c.fill();
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.arc(0, 0, R0 * 0.35, 0, 7);
    c.fill();
    c.strokeStyle = '#FFFFFF';
    c.lineCap = 'round';
    c.lineWidth = 0.9;
    for (let j = 0; j < 10; j++) {
      const an = (j * Math.PI) / 5,
        r0 = R0 * 1.1,
        r1 = R0 * 1.1 + (big ? 9 : 5) * (1 - k * 0.4);
      c.beginPath();
      c.moveTo(Math.cos(an) * r0, Math.sin(an) * r0);
      c.lineTo(Math.cos(an) * r1, Math.sin(an) * r1);
      c.stroke();
    }
    if (F.q != null && F.kind !== 'foul') {
      c.globalAlpha = (1 - k) * 0.9;
      c.font = mgFont(big ? 6 : 4.5, 900);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineWidth = 1.4;
      c.strokeStyle = '#1E2233';
      c.fillStyle = '#FFFFFF';
      c.strokeText('CRACK!', 0, R0 + 6);
      c.fillText('CRACK!', 0, R0 + 6);
    }
    c.restore();
  };
})();
