/*
 * Home Run Derby: real outcomes by timing, pitch mix with tells, camera follows the ball, player
 * avatar batter off to the side.
 */
(() => {
  const derby = ARC.derby;
  if (!derby) return;
  const gloveColor = p => {
    try {
      return wantsPink(p) ? '#FF2D87' : '#1F6BFF';
    } catch (_) {
      return '#1F6BFF';
    }
  };
  derby.how =
    'Hold the button to load up. Let go to swing when the ball reaches the plate. Early goes left, late goes right. Ten pitches, most home runs wins.';
  derby.rules = [
    'Most home runs wins',
    'Hold the button to load up. Let go to swing when the ball reaches the plate.',
    'Early goes left, late goes right.',
    'You get ten pitches. Watch the pitch name: a changeup is slow, a fastball is quick and a curveball bends.',
  ];
  derby.hud = undefined;
  derby.init = function (state) {
    state.n = 0;
    state.pitch = null;
    state.wait = 1.4;
    state.hrs = 0;
    state.hit = null;
    state.hold = null;
    state.log = [];
    state.lastHit = null;
    state.fb = null;
  };
  derby.newPitch = function (state) {
    const r = state.rnd();
    let kind = 's';
    if (state.n >= 5) kind = r < 0.34 ? 'f' : r < 0.67 ? 'c' : 'k';
    else if (state.n >= 3) kind = r < 0.5 ? 'f' : 's';
    const dur = { s: 1.35, f: 1.0, c: 1.45, k: 1.25 }[kind];
    state.pitch = {
      t: 0,
      wu: 1.15,
      dur,
      kind,
      swung: 0,
      brk: kind === 'k' ? (state.rnd() < 0.5 ? -1 : 1) : 0,
      zone: state.n >= 3 ? (state.rnd() < 0.5 ? -1 : 1) : null,
    };
  };
  /* swipe to swing: the bat goes the moment your finger travels, not when you lift it */
  derby.down = function (state, p) {
    state.sw0 = p ? { x: p.x, y: p.y, t: state.t } : null;
    state.hold = null;
  };
  derby.move = function (state, p) {
    const a = state.sw0;
    if (!a || !p) return;
    const dx = p.x - a.x,
      dy = p.y - a.y,
      distance = Math.hypot(dx, dy);
    if (distance > 1.2 && a.m == null) a.m = state.t;
    if (distance < 6) return;
    state.sw0 = null;
    const startTime = a.m != null ? a.m : a.t,
      loft = Math.max(-1, Math.min(1, -dy / distance)),
      spd = Math.min(1, distance / Math.max(0.02, state.t - startTime) / 260);
    // judge timing from when the swipe started moving (plus a beat for the bat), not from when it crossed the trigger distance
    derby.swing(state, loft, spd, Math.max(0, state.t - (startTime + 0.03)));
  };
  derby.up = function (state, p) {
    if (state.sw0 && state.pitch && !state.pitch.swung && !state.hit)
      state.fb = { txt: 'Swipe to swing', t: state.t, col: '#FFD60A' };
    state.sw0 = null;
  };
  derby.swing = function (state, loft, spd, back) {
    loft = loft || 0;
    spd = spd || 0;
    back = Math.min(0.12, back || 0);
    const pitch = state.pitch;
    if (!pitch || pitch.swung || pitch.wu > 0 || state.hit) return;
    pitch.swung = 1;
    state.swingT = state.t;
    playEffect('whoosh', { vol: 0.5 });
    const e = pitch.t - back + 0.09 - pitch.dur,
      W = (state.n < 3 ? 0.46 : state.n < 6 ? 0.38 : 0.34) * (pitch.t - back + 0.09 - pitch.dur > 0 ? 1.15 : 1),
      miss = Math.abs(e) / W,
      early = e < 0,
      random = state.rnd;
    if (miss >= 1) {
      state.fb = { txt: early ? 'TOO EARLY' : 'TOO LATE', t: state.t, col: '#FFFFFF' };
      return;
    }
    let kind, dist;
    if (miss < 0.5) {
      kind = 'hr';
      dist = Math.round(372 + (1 - miss / 0.5) * 55 + random() * 18 + Math.max(0, loft) * 18 + spd * 14);
    } else if (miss < 0.7) {
      if (random() < 0.7) {
        kind = 'hr';
        dist = Math.round(336 + random() * 28);
      } else {
        kind = 'fly';
        dist = Math.round(285 + random() * 35);
      }
    } else if (miss < 0.84) {
      kind = early ? 'fly' : 'ground';
      dist = early ? Math.round(200 + random() * 70) : Math.round(70 + random() * 50);
    } else {
      kind = 'foul';
      dist = 0;
    }
    const T = { hr: 2.1, fly: 1.9, ground: 1.4, foul: 1.1 }[kind],
      apex = kind === 'hr' ? dist * 0.3 : kind === 'fly' ? dist * 0.4 : 0;
    if (miss < 0.5) state.perf = (state.perf || 0) + 1;
    state.hs = miss < 0.5 ? 0.09 : 0.04;
    state.shk = { t: state.t, a: kind === 'hr' ? 0.9 : 0.4 };
    state.hit = {
      kind,
      dist,
      t: 0,
      T,
      apex,
      q: miss,
      side: early ? -1 : 1,
      ang: Math.max(-38, Math.min(38, (e / W) * 42 + (state.rnd() - 0.5) * 6)),
    };
    {
      const z = state.hit.ang < -8 ? -1 : state.hit.ang > 8 ? 1 : 0;
      state.hit.bonus = kind === 'hr' && pitch.zone != null && z === pitch.zone;
    }
    state.pend = {
      h: state.hit,
      at: state.t + Math.max(0.03, 0.1 - back),
      hs: state.hs + (miss < 0.5 ? 0.05 : 0.03),
      shk: state.shk,
      q: miss,
      fb: { txt: miss < 0.5 ? 'PERFECT!' : early ? 'EARLY' : 'LATE', col: miss < 0.5 ? '#FFD60A' : '#FFFFFF' },
    };
    state.hit = null;
    state.hs = 0;
    state.shk = null;
  };
  derby.step = function (state, dt) {
    if (state.pend) {
      if (state.t >= state.pend.at) {
        const pending = state.pend,
          height = pending.h;
        state.pend = null;
        state.hit = height;
        if (state.pitch) state.pitch.done = 1;
        state.hs = pending.hs;
        state.shk = { t: state.t, a: (pending.shk ? pending.shk.a : 0.5) * 1.8 };
        state.fb = Object.assign({ t: state.t }, pending.fb);
        state.cfx = { t: state.t, q: pending.q, kind: height.kind, xy: state.bxy };
        playEffect('clack', { pitch: 0.85 + (1 - pending.q) * 0.4 });
        if (height.kind !== 'foul') playEffect('thunk', { pitch: 1.7, vol: 0.55 });
        hitFeel(height.kind === 'hr' ? 'win' : 'heavy');
        if (height.kind === 'hr') roar(3.2, 0.26);
        else if (height.kind !== 'foul') roar(1.4, 0.1);
      } else {
        if (state.pitch) state.pitch.t += dt;
        return;
      }
    }
    // hit-stop: freeze a beat on contact so the crack lands
    if (state.hs > 0) {
      state.hs -= dt;
      return;
    }
    if (state.endT != null) {
      if (state.t - state.endT > 4) state.over = true;
      return;
    }
    if (state.hit) {
      const hit = state.hit;
      hit.t += dt;
      if (hit.t > hit.T + (hit.kind === 'hr' ? 0.9 : 1.2)) {
        state.react = hit.kind === 'hr' ? { k: 'hr', t: state.t } : null;
        if (hit.kind === 'hr') {
          state.score += hit.dist * (hit.bonus ? 2 : 1);
          state.hrs++;
          state.best = Math.max(state.best || 0, hit.dist);
          if (hit.bonus) state.bon = (state.bon || 0) + 1;
        }
        state.log[state.n] = hit.kind === 'hr' ? 'hr' : 'out';
        state.lastHit = hit;
        state.hit = null;
        state.pitch = null;
        state.n++;
        state.wait = 1.5;
        if (state.n >= 10) state.endT = state.t;
      }
      return;
    }
    if (!state.pitch) {
      state.wait -= dt;
      if (state.wait <= 0 && state.n < 10) derby.newPitch(state);
      return;
    }
    const pitch = state.pitch;
    if (pitch.wu > 0) {
      pitch.wu -= dt;
      return;
    }
    pitch.t += dt;
    if (pitch.t > pitch.dur + 0.45) {
      state.react = { k: 'strike', t: state.t };
      playEffect('thup', { vol: 0.7 });
      state.log[state.n] = 'out';
      state.pitch = null;
      state.n++;
      state.wait = 0.9;
      state.fb = { txt: pitch.swung ? 'STRIKE' : 'NO SWING', t: state.t, col: '#FFFFFF' };
      if (state.n >= 10) state.endT = state.t;
    }
  };
  const RES = { hr: 'Out of the park', fly: 'Out', ground: 'Out', foul: 'Foul' };
  function fire(ctx, t, x, y, s) {
    ctx.save();
    ctx.font = 'italic 900 ' + s + 'px Arial Black,Nunito,Arial,sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    const gradient = ctx.createLinearGradient(0, y - s / 2, 0, y + s / 2);
    gradient.addColorStop(0, '#FFF27A');
    gradient.addColorStop(0.45, '#FF9A1F');
    gradient.addColorStop(1, '#D8240E');
    ctx.lineWidth = s * 0.3;
    ctx.strokeStyle = '#5A0E06';
    ctx.strokeText(t, x, y);
    ctx.lineWidth = s * 0.12;
    ctx.strokeStyle = '#FFE08A';
    ctx.strokeText(t, x, y);
    ctx.fillStyle = gradient;
    ctx.fillText(t, x, y);
    ctx.restore();
  }
  function seam(ctx, x, y, r) {
    sportsFigures.ball(ctx, x, y, r, '#FFFFFF');
    ctx.strokeStyle = '#E5383B';
    ctx.lineWidth = Math.max(0.15, r * 0.09);
    ctx.beginPath();
    ctx.arc(x - r * 0.55, y, r * 0.75, -1, 1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + r * 0.55, y, r * 0.75, Math.PI - 1, Math.PI + 1);
    ctx.stroke();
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
  function wiiBatter(ctx, state, bx, base, unit, sw0, sw, reaction, lerp, RUN) {
    let pitcherPicture = null,
      hb = 3;
    attempt(() => {
      pitcherPicture = Figures.data(me);
      hb = CH.get(me).hb || 0;
    });
    if (!pitcherPicture) return;
    /* units: 100 = shoes to hair top. shoes 0-8, legs 8-37, pinstripe pants 36-43, jersey 42-66, hair 63-100 (36 wide) */
    const jer = gloveColor(me),
      hair = pitcherPicture.hair,
      skin = pitcherPicture.skin,
      homeRun = reaction && reaction.k === 'hr',
      sad = reaction && !homeRun,
      e = reaction ? state.t - reaction.t : 0,
      jump = homeRun ? Math.abs(Math.sin(e * 7)) * 7 * Math.max(0, 1 - e / 1.6) : 0,
      long = hb >= 1;
    const toX = v => bx + v * unit,
      toY = v => base - jump - v * unit,
      pin = wiiShade(jer, -0.6),
      jersey = v => wiiShade(jer, v);
    let twist = 0,
      hand = [12, 57],
      tilt = -12,
      phase = 50,
      stride = 0,
      dip = 0;
    if (state.hold && !sw0) {
      hand = [10, 60];
      tilt = -24;
      phase = 58;
      dip = 1;
    }
    if (sw0) {
      if (sw < 0.5) {
        const k = sw / 0.5;
        hand = [lerp(12, 21, k), lerp(57, 48, k)];
        tilt = lerp(-12, 10, k);
        phase = lerp(50, -4, k);
        twist = 4 * k;
        stride = 2 + Math.sin(k * Math.PI) * 2;
      } else {
        const k = (sw - 0.5) / 0.5;
        hand = [lerp(21, 3, k), lerp(48, 64, k)];
        tilt = lerp(10, 170, k);
        phase = lerp(-4, 62, k);
        twist = lerp(4, -4, k);
        stride = 2;
      }
    } else if (!reaction) phase += Math.sin(state.t * 3.8) * 4;
    {
      const pitch = state.pitch;
      if (pitch && !sw0 && !reaction) {
        const wu = pitch.wu > 0 ? 1 - pitch.wu / 1.15 : 1,
          ld = pitch.wu > 0 ? Math.max(0, (wu - 0.55) / 0.45) : Math.max(0, 1 - pitch.t / (pitch.dur * 0.6));
        stride = -ld * 3.5;
        dip = ld * 0.8;
        hand = [hand[0] - ld * 2, hand[1] + ld * 1.5];
        tilt -= ld * 10;
      }
    }
    /* after the follow-through, settle back into the stance */
    if (state.swingT != null && !reaction) {
      const bk = Math.max(0, Math.min(1, (state.t - state.swingT - 0.55) / 0.3));
      if (bk > 0 && state.t - state.swingT < 0.9) {
        const e2 = bk * bk * (3 - 2 * bk);
        hand = [lerp(hand[0], 12, e2), lerp(hand[1], 57, e2)];
        tilt = lerp(tilt, tilt > 90 ? 348 : -12, e2);
        phase = lerp(phase, 50, e2);
        twist = lerp(twist, 0, e2);
      }
    }
    if (homeRun) hand = null;
    else if (sad) {
      const sh = Math.sin(e * 9) * Math.max(0, 1 - e / 1.2);
      hand = [10 + sh, 52];
      tilt = -40 + sh * 6;
      phase = 30;
      twist = sh * 0.6;
    }
    let runL = null;
    if (RUN) {
      hand = null;
      const ph2 = state.t * 13;
      runL = Math.sin(ph2) * 6;
      stride = 0;
    }
    ctx.fillStyle = 'rgba(60,30,10,.28)';
    ctx.beginPath();
    ctx.ellipse(toX(3), base - 0.5, 15 * unit, 3 * unit, 0, 0, 7);
    ctx.fill();
    /* pinstripe legs, knees bent toward the plate */
    const legP = (pts, w0, w1) => {
      const off = (k, f) => {
        const p = pts[k],
          q = pts[Math.min(k + 1, pts.length - 1)],
          r = pts[Math.max(k - 1, 0)],
          dx = q[0] - r[0],
          dy = q[1] - r[1],
          distance = Math.hypot(dx, dy) || 1,
          w = w0 + ((w1 - w0) * k) / (pts.length - 1);
        return [p[0] - ((dy / distance) * f * w) / 2, p[1] + ((dx / distance) * f * w) / 2];
      };
      ctx.save();
      ctx.fillStyle = '#F3EFE6';
      ctx.beginPath();
      pts.forEach((_, k) => {
        const a = off(k, 1);
        k ? ctx.lineTo(toX(a[0]), toY(a[1])) : ctx.moveTo(toX(a[0]), toY(a[1]));
      });
      for (let k = pts.length - 1; k >= 0; k--) {
        const a = off(k, -1);
        ctx.lineTo(toX(a[0]), toY(a[1]));
      }
      ctx.closePath();
      ctx.fill();
      ctx.clip();
      ctx.strokeStyle = pin;
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = 0.55 * unit;
      for (const f of [-0.6, -0.2, 0.2, 0.6]) {
        ctx.beginPath();
        pts.forEach((_, k) => {
          const a = off(k, f);
          k ? ctx.lineTo(toX(a[0]), toY(a[1])) : ctx.moveTo(toX(a[0]), toY(a[1]));
        });
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const gradient = ctx.createLinearGradient(toX(pts[0][0] - 4), 0, toX(pts[0][0] + 4), 0);
      gradient.addColorStop(0, 'rgba(0,0,0,.18)');
      gradient.addColorStop(0.5, 'rgba(0,0,0,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(toX(-20), toY(40), 40 * unit, 40 * unit);
      ctx.restore();
    };
    const shoe = (x, y) => {
      ctx.save();
      ctx.translate(toX(x), toY(y));
      ctx.rotate(0.28);
      const plateWidth = 15 * unit,
        plateHeight = 6.6 * unit;
      ctx.fillStyle = 'rgba(0,0,0,.22)';
      ctx.beginPath();
      ctx.ellipse(1 * unit, plateHeight * 0.55, plateWidth * 0.55, 1.6 * unit, 0, 0, 7);
      ctx.fill();
      const sh = () => {
        ctx.beginPath();
        ctx.moveTo(-plateWidth * 0.42, plateHeight * 0.4);
        ctx.quadraticCurveTo(-plateWidth * 0.5, -plateHeight * 0.6, -plateWidth * 0.15, -plateHeight * 0.75);
        ctx.quadraticCurveTo(plateWidth * 0.25, -plateHeight * 0.85, plateWidth * 0.42, -plateHeight * 0.2);
        ctx.quadraticCurveTo(plateWidth * 0.6, plateHeight * 0.25, plateWidth * 0.45, plateHeight * 0.5);
        ctx.closePath();
      };
      const gradient = ctx.createLinearGradient(0, -plateHeight, 0, plateHeight);
      gradient.addColorStop(0, '#FFFFFF');
      gradient.addColorStop(1, '#D9D6CF');
      ctx.fillStyle = gradient;
      sh();
      ctx.fill();
      ctx.save();
      sh();
      ctx.clip();
      ctx.strokeStyle = pin;
      ctx.lineWidth = 1.3 * unit;
      ctx.lineCap = 'round';
      for (const dx of [-3.2, -0.8, 1.6]) {
        ctx.beginPath();
        ctx.moveTo((dx - 1.2) * unit, plateHeight * 0.45);
        ctx.quadraticCurveTo((dx + 0.2) * unit, -plateHeight * 0.1, (dx + 1.6) * unit, -plateHeight * 0.8);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(60,30,20,.55)';
      ctx.fillRect(-plateWidth * 0.6, plateHeight * 0.25, plateWidth * 1.2, plateHeight * 0.4);
      ctx.restore();
      ctx.strokeStyle = 'rgba(0,0,0,.3)';
      ctx.lineWidth = 0.35;
      sh();
      ctx.stroke();
      ctx.restore();
    };
    const bL = RUN
        ? [
            [-2, 30],
            [-2 - runL, 18],
            [0 - runL * 1.4, 8 + Math.max(0, runL) * 0.6],
          ]
        : homeRun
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
        : homeRun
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
    ctx.save();
    ctx.fillStyle = '#F3EFE6';
    ctx.beginPath();
    ctx.moveTo(toX(-7.5), toY(36));
    ctx.lineTo(toX(7.5), toY(36));
    ctx.quadraticCurveTo(toX(8.6), toY(31), toX(5), toY(27.5));
    ctx.quadraticCurveTo(toX(0), toY(26), toX(-5), toY(27.5));
    ctx.quadraticCurveTo(toX(-8.6), toY(31), toX(-7.5), toY(36));
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = pin;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 0.55 * unit;
    for (let xx = -7.5; xx < 9; xx += 1.9) {
      ctx.beginPath();
      ctx.moveTo(toX(xx), toY(36));
      ctx.lineTo(toX(xx + 0.4), toY(26));
      ctx.stroke();
    }
    ctx.restore();
    const radians = Math.PI / 180,
      BL = 66,
      bd = [
        Math.cos(tilt * radians) * Math.cos(phase * radians) * BL,
        -Math.sin(phase * radians) * BL + Math.sin(tilt * radians) * Math.cos(phase * radians) * BL * 0.22,
      ];
    const bat = () => {
      if (!hand) return;
      const hx = toX(hand[0]),
        hy = toY(hand[1]),
        len = Math.hypot(bd[0], bd[1]) * unit,
        angle = Math.atan2(bd[1], bd[0]);
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(angle);
      const gradient = ctx.createLinearGradient(0, -3 * unit, 0, 3 * unit);
      gradient.addColorStop(0, '#F2D58E');
      gradient.addColorStop(0.5, '#D9A650');
      gradient.addColorStop(1, '#A06C28');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(-2 * unit, -1.2 * unit);
      ctx.lineTo(len * 0.5, -1.8 * unit);
      ctx.lineTo(len, -4 * unit);
      ctx.arc(len, 0, 4 * unit, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(len * 0.5, 1.8 * unit);
      ctx.lineTo(-2 * unit, 1.2 * unit);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    const away = tilt > 40 && tilt < 140;
    if (away) bat();
    /* jersey: rounded box, narrower at the shoulders, shaded */
    const tx = twist;
    ctx.save();
    ctx.translate(toX(0), toY(34));
    ctx.rotate(0.07);
    ctx.translate(-toX(0), -toY(34));
    const gradient = ctx.createLinearGradient(toX(-11), 0, toX(11), 0);
    gradient.addColorStop(0, jersey(-0.35));
    gradient.addColorStop(0.35, jersey(-0.08));
    gradient.addColorStop(0.75, jer);
    gradient.addColorStop(1, jersey(0.12));
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(toX(-9.5), toY(34));
    ctx.lineTo(toX(9.5), toY(34));
    ctx.lineTo(toX(10 + tx), toY(51));
    ctx.quadraticCurveTo(toX(9.6 + tx), toY(56), toX(5 + tx), toY(56));
    ctx.lineTo(toX(-5 + tx), toY(56));
    ctx.quadraticCurveTo(toX(-9.6 + tx), toY(56), toX(-10 + tx), toY(51));
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    ctx.fillRect(toX(-9.5), toY(35.4), 19 * unit, 1.4 * unit);
    ctx.restore();
    const hx = toX(1 + tx * 0.6),
      hy = toY(sad ? 50 : 52.5);
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(sad ? 0.2 : 0.06);
    ctx.scale(0.92, 0.92);
    const helmetGradient = ctx.createRadialGradient(-5 * unit, -34 * unit, 2 * unit, 0, -22 * unit, 32 * unit);
    helmetGradient.addColorStop(0, wiiShade(hair, 0.4));
    helmetGradient.addColorStop(0.6, wiiShade(hair, 0.08));
    helmetGradient.addColorStop(1, wiiShade(hair, -0.22));
    ctx.fillStyle = helmetGradient;
    ctx.beginPath();
    if (long) {
      ctx.moveTo(-11 * unit, 1 * unit);
      ctx.bezierCurveTo(-15 * unit, -2 * unit, -16.5 * unit, -14 * unit, -16.5 * unit, -26 * unit);
      ctx.bezierCurveTo(-16.5 * unit, -41 * unit, -9 * unit, -47.5 * unit, 0, -47.5 * unit);
      ctx.bezierCurveTo(9 * unit, -47.5 * unit, 16.5 * unit, -41 * unit, 16.5 * unit, -26 * unit);
      ctx.bezierCurveTo(16.5 * unit, -14 * unit, 15 * unit, -2 * unit, 11 * unit, 1 * unit);
      ctx.quadraticCurveTo(0, 4 * unit, -11 * unit, 1 * unit);
    } else {
      ctx.fillStyle = skin;
      ctx.ellipse(0, -3 * unit, 9 * unit, 4 * unit, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = helmetGradient;
      ctx.beginPath();
      ctx.moveTo(-14 * unit, -4 * unit);
      ctx.quadraticCurveTo(-17 * unit, -18 * unit, -16 * unit, -30 * unit);
      ctx.quadraticCurveTo(-14.5 * unit, -45 * unit, 0, -45.5 * unit);
      ctx.quadraticCurveTo(14.5 * unit, -45 * unit, 16 * unit, -30 * unit);
      ctx.quadraticCurveTo(17 * unit, -18 * unit, 14 * unit, -4 * unit);
      ctx.quadraticCurveTo(0, -8 * unit, -14 * unit, -4 * unit);
    }
    ctx.fill();
    ctx.restore();
    /* the round glove */
    const glove = (x, y, r) => {
      const gradient = ctx.createRadialGradient(x - 1.6 * unit, y - 1.8 * unit, 0.5 * unit, x, y, r * unit);
      gradient.addColorStop(0, jersey(0.5));
      gradient.addColorStop(0.45, jer);
      gradient.addColorStop(1, jersey(-0.4));
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, r * unit, 0, 7);
      ctx.fill();
    };
    if (hand) {
      if (!away) bat();
      glove(toX(hand[0]), toY(hand[1]), 6);
    } else if (RUN) {
      glove(toX(-9 + runL), toY(42), 4.4);
      glove(toX(12 - runL), toY(44), 4.4);
    } else if (homeRun) {
      glove(toX(-15), toY(90), 5.2);
      glove(toX(16), toY(92), 5.2);
    } else {
      glove(toX(-11.5), toY(40), 5);
      glove(toX(11.5), toY(39), 5);
    }
    if (homeRun && !RUN) {
      ctx.save();
      ctx.translate(toX(14), base - 1);
      ctx.rotate(0.12);
      ctx.fillStyle = '#D9A650';
      ctx.fillRect(0, -1.4 * unit, 40 * unit, 2.8 * unit);
      ctx.restore();
    }
  }
  /* Set, leg kick, stride, over-the-top throw, follow-through. */
  function wiiPitcher(ctx, state, x, base, unit, pitch) {
    let pitcherPicture = null;
    attempt(() => (pitcherPicture = Figures.data(other(me))));
    if (!pitcherPicture) return;
    const jer = gloveColor(other(me)),
      pin = wiiShade(jer, -0.6),
      toX = v => x + v * unit,
      toY = v => base - v * unit,
      mix = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
    const windUp = pitch && pitch.wu > 0 ? 1 - pitch.wu / 1.15 : 0,
      rel = pitch && !(pitch.wu > 0) ? pitch.t : -1;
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
    if (pitch && pitch.wu > 0) {
      if (windUp < 0.3) {
        const k = windUp / 0.3;
        mitt = [mix(-7, -2, k), mix(44, 58, k)];
        hand = [mix(7, 2, k), mix(44, 58, k)];
      } else if (windUp < 0.7) {
        const k = (windUp - 0.3) / 0.4;
        mitt = [-2, 58];
        hand = [2, 58];
        lift = Math.sin((k * Math.PI) / 2) * 14;
        lean = -0.06 * k;
      } else {
        const k = (windUp - 0.7) / 0.3;
        mitt = [mix(-2, -14, k), mix(58, 54, k)];
        hand = [mix(2, 16, k), mix(58, 72, k)];
        lift = mix(14, 0, k);
        stride = k * 4;
        lean = mix(-0.06, 0.02, k);
      }
    } else if (rel >= 0 && rel < 0.6) {
      const k = Math.min(1, rel / 0.18);
      mitt = [-12, 46];
      hand = [mix(16, -6, k), mix(72, 34, k)];
      stride = 4;
      lean = mix(0.02, 0.16, k);
      ball = false;
      lift = rel > 0.2 ? Math.min(8, (rel - 0.2) * 40) : 0;
    } else if (rel >= 0.6) {
      ball = false;
    }
    ctx.fillStyle = 'rgba(60,30,10,.25)';
    ctx.beginPath();
    ctx.ellipse(toX(0), base, 13 * unit, 2.6 * unit, 0, 0, 7);
    ctx.fill();
    ctx.save();
    ctx.translate(toX(0), toY(8));
    ctx.rotate(lean);
    ctx.translate(-toX(0), -toY(8));
    /* legs: front view, pinstripes; her left leg (screen right) lifts for the kick */
    const leg = (lx, top, bot, lifted) => {
      const y0 = toY(top),
        y1 = toY(bot);
      ctx.fillStyle = '#F3EFE6';
      ctx.beginPath();
      ctx.roundRect(toX(lx - 2.6), y0, 5.2 * unit, y1 - y0, 2 * unit);
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = pin;
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = 0.6 * unit;
      for (const dx of [-1.6, -0.5, 0.6, 1.7]) {
        ctx.beginPath();
        ctx.moveTo(toX(lx + dx), y0);
        ctx.lineTo(toX(lx + dx), y1);
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = '#FBFAF6';
      ctx.strokeStyle = 'rgba(0,0,0,.3)';
      ctx.lineWidth = 0.3;
      ctx.beginPath();
      ctx.ellipse(toX(lx), y1 + 0.4 * unit, 4.4 * unit, 2.6 * unit, 0, 0, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pin;
      ctx.fillRect(toX(lx - 2.4), y1 - 0.3 * unit, 4.8 * unit, 1 * unit);
    };
    leg(-3.2 - stride * 0.4, 31, 4, 0);
    leg(3.2 + stride, 31, 4 + lift, 1);
    ctx.fillStyle = '#F3EFE6';
    ctx.beginPath();
    ctx.roundRect(toX(-7.5), toY(36), 15 * unit, 9 * unit, 3 * unit);
    ctx.fill();
    /* jersey */
    const gradient = ctx.createLinearGradient(toX(-10), 0, toX(10), 0);
    gradient.addColorStop(0, wiiShade(jer, -0.25));
    gradient.addColorStop(0.5, jer);
    gradient.addColorStop(1, wiiShade(jer, -0.15));
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(toX(-9.5), toY(34));
    ctx.lineTo(toX(9.5), toY(34));
    ctx.lineTo(toX(10), toY(51));
    ctx.quadraticCurveTo(toX(9.6), toY(56), toX(5), toY(56));
    ctx.lineTo(toX(-5), toY(56));
    ctx.quadraticCurveTo(toX(-9.6), toY(56), toX(-10), toY(51));
    ctx.closePath();
    ctx.fill();
    if (pitcherPicture.F && pitcherPicture.F.complete && pitcherPicture.F.naturalWidth) {
      const hw = 34 * unit,
        hh = (hw * 194) / 172;
      ctx.drawImage(pitcherPicture.F, toX(0) - hw / 2, toY(54) - hh * 0.93, hw, hh);
    }
    ctx.restore();
    /* hands float: brown mitt and a bare throwing hand with the ball */
    ctx.fillStyle = '#8B4F22';
    ctx.beginPath();
    ctx.ellipse(toX(mitt[0]), toY(mitt[1]), 4.4 * unit, 4.8 * unit, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#5E3214';
    ctx.beginPath();
    ctx.ellipse(toX(mitt[0]), toY(mitt[1]) + 0.4 * unit, 2.4 * unit, 2.6 * unit, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = pitcherPicture.skin;
    ctx.beginPath();
    ctx.arc(toX(hand[0]), toY(hand[1]), 3.4 * unit, 0, 7);
    ctx.fill();
    if (ball && pitch) {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(toX(hand[0] + 1.6), toY(hand[1] + 1.6), 1.6 * unit, 0, 7);
      ctx.fill();
    }
  }

  function fieldCam(ctx, state, height) {
    const hit = state.hit,
      flight = Math.min(1, (hit.t - 0.0) / hit.T),
      i = sportsFigures.img('bg_baseball');
    const project = (cam, fy) => {
        const k = 1 / (1 + Math.max(-20, fy) / 150);
        return [50 + cam * 0.72 * k, height * 0.98 - height * 0.72 * (1 - 1 / (1 + Math.max(-20, fy) / 170))];
      },
      hs = fy => 0.25 / (1 + fy / 150);
    const sky = ctx.createLinearGradient(0, 0, 0, height * 0.3);
    sky.addColorStop(0, '#5FA8F0');
    sky.addColorStop(1, '#BFE3FF');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 100, height);
    const wallY = project(0, 400)[1];
    if (i) {
      const imageWidth = i.naturalWidth;
      ctx.drawImage(i, 0, 330, imageWidth, 320, -6, 0, 112, wallY);
    }
    ctx.fillStyle = '#1D4E8F';
    ctx.fillRect(0, wallY - 4, 100, 4);
    ctx.fillStyle = '#FFD21F';
    ctx.fillRect(0, wallY - 4.5, 100, 0.6);
    ctx.fillStyle = '#4FA23A';
    ctx.fillRect(0, wallY, 100, height);
    for (let fy = 0; fy < 400; fy += 40) {
      const a = project(0, fy)[1],
        b = project(0, fy + 20)[1];
      ctx.fillStyle = 'rgba(255,255,255,.07)';
      ctx.fillRect(0, b, 100, a - b);
    }
    /* infield dirt diamond, foul lines, bases, mound */
    const projectNow = (x, y) => project(x, y);
    ctx.fillStyle = '#C8935A';
    ctx.beginPath();
    [
      [0, -12],
      [75, 60],
      [0, 150],
      [-75, 60],
    ].forEach(([x, y], k) => {
      const q = projectNow(x, y);
      k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
    });
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4FA23A';
    ctx.beginPath();
    [
      [0, 14],
      [52, 64],
      [0, 112],
      [-52, 64],
    ].forEach(([x, y], k) => {
      const q = projectNow(x, y);
      k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
    });
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 0.6;
    for (const sg of [-1, 1]) {
      const a = projectNow(0, 0),
        b = projectNow(sg * 300, 300);
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }
    const m = projectNow(0, 60);
    ctx.fillStyle = '#C8935A';
    ctx.beginPath();
    ctx.ellipse(m[0], m[1], 5, 1.8, 0, 0, 7);
    ctx.fill();
    for (const [x, y] of [
      [0, 0],
      [64, 64],
      [0, 128],
      [-64, 64],
    ]) {
      const q = projectNow(x, y);
      ctx.fillStyle = '#fff';
      ctx.fillRect(q[0] - 1.1, q[1] - 0.6, 2.2, 1.2);
    }
    /* the ball */
    const ang = ((hit.ang * Math.PI) / 180) * 0.9,
      d = hit.dist * flight,
      fx = Math.sin(ang) * d,
      fy = Math.cos(ang) * d,
      ht =
        hit.kind === 'ground'
          ? Math.abs(Math.sin(flight * Math.PI * 3)) * (1 - flight) * 6
          : hit.apex * 4 * flight * (1 - flight),
      ground = project(fx, fy),
      pointScale = hs(fy);
    ctx.fillStyle = 'rgba(0,0,0,.3)';
    ctx.beginPath();
    ctx.ellipse(ground[0], ground[1], Math.max(0.6, pointScale * 14), Math.max(0.25, pointScale * 5), 0, 0, 7);
    ctx.fill();
    for (let k = 1; k < 5; k++) {
      const u2 = Math.max(0, flight - k * 0.035),
        d2 = hit.dist * u2,
        f2 = [Math.sin(ang) * d2, Math.cos(ang) * d2],
        h2 = hit.kind === 'ground' ? 0 : hit.apex * 4 * u2 * (1 - u2),
        q = project(f2[0], f2[1]);
      ctx.fillStyle = `rgba(255,255,255,${0.4 - k * 0.08})`;
      ctx.beginPath();
      ctx.arc(q[0], q[1] - h2 * hs(f2[1]) * 4.2, Math.max(0.6, pointScale * 10), 0, 7);
      ctx.fill();
    }
    seam(ctx, ground[0], ground[1] - ht * pointScale * 4.2, Math.max(0.8, pointScale * 12));
    if (flight < 1) {
      ctx.save();
      ctx.font = golfFont(3, 900);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tt = Math.round(d) + ' FT',
        textWidth = ctx.measureText(tt).width + 4,
        yy = ground[1] - ht * pointScale * 4.2 - 6;
      ctx.fillStyle = 'rgba(20,30,60,.82)';
      ctx.beginPath();
      ctx.roundRect(ground[0] - textWidth / 2, yy - 2.7, textWidth, 5.4, 2.7);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText(tt, ground[0], yy + 0.1);
      ctx.restore();
    } else {
      sportsFigures.bigText(ctx, 'Out', 50, height * 0.3, 11, '#FFFFFF', '#9BB4D6');
      sportsFigures.bigText(ctx, hit.dist + ' FT', 50, height * 0.3 + 12, 6, '#FFFFFF', '#9BB4D6');
    }
  }

  function results(ctx, state, H) {
    const e = Math.min(1, (state.t - state.endT) / 0.5),
      hr = state.hrs,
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
    ctx.fillStyle = `rgba(8,14,34,${0.7 * e})`;
    ctx.fillRect(0, 0, 100, H);
    ctx.save();
    ctx.globalAlpha = e;
    const y0 = H * 0.22;
    ctx.fillStyle = 'rgba(255,255,255,.96)';
    ctx.beginPath();
    ctx.roundRect(10, y0, 80, H * 0.5, 5);
    ctx.fill();
    ctx.strokeStyle = '#1E64C8';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#1E64C8';
    ctx.beginPath();
    ctx.roundRect(10, y0, 80, 11, [5, 5, 0, 0]);
    ctx.fill();
    ctx.font = golfFont(4.4, 900);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.fillText('RESULTS', 50, y0 + 5.7);
    ctx.fillStyle = '#1E2233';
    ctx.font = golfFont(3.4, 800);
    ctx.fillText('Home runs', 50, y0 + 18);
    ctx.font = golfFont(9, 900);
    ctx.fillStyle = '#1E64C8';
    ctx.fillText(String(hr), 50, y0 + 27);
    ctx.font = golfFont(3.2, 800);
    ctx.fillStyle = '#4A5068';
    ctx.fillText(state.score.toLocaleString() + ' FT total', 50, y0 + 35);
    ctx.font = golfFont(3, 800);
    ctx.fillStyle = '#1E2233';
    ctx.fillText('Longest homer  ' + (state.best ? state.best + ' FT' : 'none'), 50, y0 + 44);
    ctx.fillText('Perfect swings  ' + (state.perf || 0) + ' of 10', 50, y0 + 50);
    if (state.bon) ctx.fillText('2X homers  ' + state.bon, 50, y0 + 56);
    {
      const nx =
        hr < 4 ? [4, 'bronze'] : hr < 6 ? [6, 'silver'] : hr < 8 ? [8, 'gold'] : hr < 10 ? [10, 'platinum'] : null;
      if (nx) {
        ctx.font = golfFont(2.8, 800);
        ctx.fillStyle = '#1E64C8';
        ctx.fillText(`${nx[0] - hr} more for ${nx[1]}`, 50, y0 + (state.bon ? 62 : 57));
      }
    }
    const my = y0 + H * 0.5 - 20,
      pop = 1 + Math.max(0, 0.3 - (state.t - state.endT - 0.5)) * 1.2;
    if (M) {
      ctx.save();
      ctx.translate(50, my);
      ctx.scale(pop, pop);
      ctx.fillStyle = '#D7263D';
      ctx.beginPath();
      ctx.moveTo(-6, -14);
      ctx.lineTo(-2, -4);
      ctx.lineTo(2, -4);
      ctx.lineTo(6, -14);
      ctx.closePath();
      ctx.fill();
      const gradient = ctx.createRadialGradient(-2.5, -2.5, 1, 0, 0, 9);
      gradient.addColorStop(0, M[1]);
      gradient.addColorStop(1, M[2]);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 2, 8.5, 0, 7);
      ctx.fill();
      ctx.strokeStyle = M[2];
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      for (let j = 0; j < 10; j++) {
        const rr = j % 2 ? 1.8 : 4.2,
          aa = -Math.PI / 2 + (j * Math.PI) / 5;
        ctx.lineTo(Math.cos(aa) * rr, 2 + Math.sin(aa) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.font = golfFont(3.6, 900);
      ctx.fillStyle = M[2];
      ctx.fillText(M[0] + ' MEDAL', 50, my + 15);
    } else {
      ctx.font = golfFont(3.6, 900);
      ctx.fillStyle = '#4A5068';
      ctx.fillText('3 home runs earns a medal', 50, my + 4);
    }
    ctx.restore();
  }

  function roar(len, vol) {
    try {
      if (SoundState.muted) return;
      const audio = sharedAudio(),
        t = audio.currentTime,
        n = audio.sampleRate * len,
        buffer = audio.createBuffer(1, n, audio.sampleRate),
        samples = buffer.getChannelData(0);
      for (let i = 0; i < n; i++) samples[i] = Math.random() * 2 - 1;
      const src = audio.createBufferSource();
      src.buffer = buffer;
      const filter = audio.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 900;
      filter.Q.value = 0.6;
      const gain = audio.createGain();
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(vol || 0.22, t + 0.35);
      gain.gain.linearRampToValueAtTime(0, t + len);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(audio.destination);
      src.start(t);
      src.stop(t + len);
    } catch (error) {
      report(error);
    }
  }

  function balls(ctx, state) {
    const pan = (x, y, w, h) => {
      ctx.fillStyle = 'rgba(20,24,40,.78)';
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.55)';
      ctx.lineWidth = 0.4;
      ctx.stroke();
    };
    pan(4, 15, 46, 6.6);
    for (let i = 0; i < 10; i++) {
      const x = 7.8 + i * 4.2,
        y = 18.3,
        h = (state.log || [])[i];
      if (h === 'hr') {
        ctx.fillStyle = '#FFC21F';
        ctx.strokeStyle = '#C27A00';
        ctx.lineWidth = 0.25;
        ctx.beginPath();
        for (let j = 0; j < 10; j++) {
          const rr = j % 2 ? 0.8 : 1.8,
            aa = -Math.PI / 2 + (j * Math.PI) / 5;
          ctx.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        sportsFigures.ball(ctx, x, y, 1.5, h === 'out' ? '#9AA3B5' : '#FFFFFF');
        ctx.strokeStyle = 'rgba(0,0,0,.2)';
        ctx.lineWidth = 0.2;
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, 7);
        ctx.stroke();
      }
    }
    pan(56, 15, 40, 6.6);
    ctx.textBaseline = 'middle';
    ctx.font = golfFont(2.6, 900);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFD21F';
    ctx.fillText(`PITCH ${Math.min(10, state.n + 1)}/10`, 58.5, 18.4);
    ctx.font = golfFont(3.4, 900);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFFFFF';
    {
      const lv = state.hit && state.hit.kind !== 'foul' && state.liveFt != null;
      ctx.fillStyle = lv ? '#FFD21F' : '#FFFFFF';
      ctx.fillText((lv ? state.liveFt : state.score).toLocaleString() + ' FT', 94, 18.4);
    }
  }
  function batView(ctx, state, height) {
    const B = sportsFigures.bg(ctx, height, 'bg_baseball', '#6FB7EE'),
      toY = B.Y,
      plate = toY(0.83),
      mound = toY(0.565),
      zx = 50,
      zy = plate - 16,
      pitch = state.pitch;
    const sby = toY(0.385);
    ctx.save();
    ctx.font = golfFont(3.4, 900);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFD21F';
    const ZP =
      pitch && pitch.zone != null
        ? pitch.zone
        : state.hit && state.lastP && state.lastP.zone != null
          ? state.lastP.zone
          : null;
    ctx.fillText(
      ZP != null ? `2X FEET: ${['LEFT', 'CENTER', 'RIGHT'][ZP + 1]} FIELD` : 'HOME RUN DERBY',
      50,
      sby - 1.8,
    );
    ctx.font = golfFont(2.6, 800);
    ctx.fillStyle = '#fff';
    ctx.fillText(state.hrs ? `${state.hrs} HOME RUN${state.hrs === 1 ? '' : 'S'}` : 'GOOD LUCK', 50, sby + 2.8);
    ctx.restore();
    if (ZP != null) {
      const zx2 = 50 + ZP * 31,
        zy2 = toY(0.455),
        pu = 0.5 + 0.5 * Math.sin(performance.now() / 180);
      ctx.save();
      ctx.fillStyle = `rgba(255,210,31,${0.75 + 0.25 * pu})`;
      ctx.strokeStyle = '#7A4A00';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.roundRect(zx2 - 5, zy2 - 3, 10, 6, 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = golfFont(3.6, 900);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#5A2E00';
      ctx.fillText('2X', zx2, zy2 + 0.2);
      ctx.restore();
    }
    wiiPitcher(ctx, state, 50, mound + 1.5, 0.26, pitch);
    if ((pitch && !(pitch.wu > 0) && pitch.t < 2.2) || (state.hit && state.hit.t < 1.6 && state.lastP)) {
      const LP = pitch && !(pitch.wu > 0) ? pitch : state.lastP;
      if (LP) {
        state.lastP = LP;
        const nm = { s: 'Straight', f: 'Fastball', c: 'Changeup', k: 'Curveball' }[LP.kind],
          mph = LP.mph || (LP.mph = Math.round({ s: 68, f: 88, c: 66, k: 74 }[LP.kind] + state.rnd() * 5));
        ctx.save();
        ctx.font = 'italic 900 5.2px Arial Rounded MT Bold,Nunito,Arial,sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'alphabetic';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 1.3;
        ctx.strokeStyle = '#123A66';
        ctx.fillStyle = '#8FDBFF';
        ctx.strokeText(nm, 96, height * 0.86);
        ctx.fillText(nm, 96, height * 0.86);
        ctx.strokeText(mph + ' mph', 96, height * 0.86 + 6.2);
        ctx.fillText(mph + ' mph', 96, height * 0.86 + 6.2);
        ctx.restore();
      }
    }
    /* strike box */

    if (pitch && !pitch.done && !(pitch.wu > 0) && pitch.t < pitch.dur + 0.3) {
      const e = Math.min(1, pitch.t / pitch.dur),
        ex = Math.pow(e, 1.25),
        dx = pitch.brk * 7 * Math.sin(Math.min(1, e) * Math.PI) * (1 - e * 0.35),
        x = zx + dx * (1 - ex * 0.2),
        y = mound - 15 + (zy - 1.5 - (mound - 15)) * ex,
        r = 1.4 + ex * 2.6,
        gyy = mound + (plate + 2 - mound) * ex;
      state.bxy = [x, y, r];
      ctx.fillStyle = 'rgba(0,0,0,.25)';
      ctx.beginPath();
      ctx.ellipse(x, gyy, r * 1.1, r * 0.35, 0, 0, 7);
      ctx.fill();
      if (pitch.kind === 'f' && e < 0.95) {
        ctx.strokeStyle = 'rgba(255,255,255,.45)';
        ctx.lineWidth = r * 0.9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, y - r * 2.2);
        ctx.lineTo(x, y - r * 0.3);
        ctx.stroke();
      }
      seam(ctx, x, y, r);
    }
    if (state.hit && state.hit.kind !== 'foul') {
      const hit = state.hit,
        flight = Math.min(1, hit.t / hit.T),
        hy = toY(0.49),
        k = 60,
        d = hit.dist * flight,
        pointScale = k / (k + d),
        hft =
          hit.kind === 'ground'
            ? Math.abs(Math.sin(flight * Math.PI * 3)) * (1 - flight) * 6
            : hit.apex * 4 * flight * (1 - flight),
        x = zx + (hit.ang / 40) * 44 * (1 - pointScale),
        gy = hy + (zy + 4 - hy) * pointScale,
        y = gy - hft * pointScale * 0.9 - (1 - flight) * 0,
        r = Math.max(0.55, 3.3 * pointScale);
      ctx.fillStyle = 'rgba(0,0,0,' + (0.25 * pointScale + 0.08) + ')';
      ctx.beginPath();
      ctx.ellipse(x, gy, r * 1.2, r * 0.4, 0, 0, 7);
      ctx.fill();
      if (!(hit.kind === 'hr' && flight >= 1)) seam(ctx, x, y, r);
      state.liveFt = flight < 1 ? Math.round(d) : null;
      if (hit.kind === 'hr' && flight > 0.8) {
        const fk = Math.min(1, (hit.t - hit.T * 0.8) / 1.2);
        for (let j = 0; j < 3; j++) {
          const fx = x + (j - 1) * 16,
            fy = hy - 16 - j * 5,
            rr = 4 + fk * 10;
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - fk);
          for (let i = 0; i < 10; i++) {
            const an = i * 0.628;
            ctx.strokeStyle = ['#FFD60A', '#FF2D87', '#7FE3FF'][j];
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(fx + Math.cos(an) * rr * 0.4, fy + Math.sin(an) * rr * 0.4);
            ctx.lineTo(fx + Math.cos(an) * rr, fy + Math.sin(an) * rr);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
      if (flight >= 1 && hit.kind !== 'hr') {
        sportsFigures.bigText(ctx, RES[hit.kind], 50, height * 0.3, 10, '#FFFFFF', '#9BB4D6');
        sportsFigures.bigText(ctx, hit.dist + ' FT', 50, height * 0.3 + 12, 6, '#FFFFFF', '#9BB4D6');
      }
      if (hit.kind === 'hr' && flight >= 0.72) {
        fire(ctx, hit.bonus ? '2X! Out of the park' : 'Out of the park', 50, height * 0.185, hit.bonus ? 10 : 11);
        sportsFigures.bigText(ctx, hit.dist + ' FT', 50, height * 0.185 + 12, 6.5, '#FFFFFF', '#9BB4D6');
      }
    }
    /* foul ball flies off to the side */
    if (state.hit && state.hit.kind === 'foul') {
      const hit = state.hit,
        flight = Math.min(1, hit.t / hit.T),
        x = zx + hit.side * flight * 75,
        y = zy - Math.sin(flight * Math.PI * 0.6) * 50,
        r = 3.2 * (1 - flight * 0.7);
      if (flight < 1) seam(ctx, x, y, r);
    }
    const bx = 29,
      base = Math.min(height - 2, plate + 19),
      U = 0.74,
      HT =
        state.hit && state.hit.kind !== 'foul' && state.hit.t > 0.75
          ? { k: state.hit.kind, t: state.t - state.hit.t + 0.75 }
          : null,
      R = HT || (state.react && state.t - state.react.t < 1.6 && !pitch && !state.hit ? state.react : null);
    const sw0 = state.swingT != null && state.t - state.swingT < 0.9 ? Math.min(1, (state.t - state.swingT) / 0.22) : 0,
      sw = sw0 ? 1 - Math.pow(1 - sw0, 2.2) : 0,
      lerp = (a, b2, k) => a + (b2 - a) * k;
    const RUN = state.hit && state.hit.kind !== 'foul' && state.hit.t > 0.45 ? state.hit.t - 0.45 : 0;
    if (RUN) {
      ctx.save();
      ctx.translate(bx + 10, base - 0.5);
      ctx.rotate(0.18);
      ctx.fillStyle = '#D9A650';
      ctx.fillRect(0, -1.2, 34, 2.4);
      ctx.restore();
    }
    wiiBatter(
      ctx,
      state,
      bx + RUN * 30,
      base - RUN * 3,
      U * (1 - Math.min(0.25, RUN * 0.08)),
      RUN ? 0 : sw0,
      RUN ? 0 : sw,
      RUN ? null : R,
      lerp,
      RUN,
    );
    if (!state.n && !state.hit && !(pitch && pitch.swung) && (!pitch || pitch.wu > 0 || pitch.t < pitch.dur * 0.6)) {
      // first pitch only: a clear coach card with a moving swipe arrow
      const yy = height * 0.945,
        tt = (performance.now() % 1300) / 1300,
        ax = 28 + tt * 44;
      ctx.save();
      ctx.fillStyle = 'rgba(12,22,48,.78)';
      ctx.beginPath();
      ctx.roundRect(14, yy - 7.5, 72, 17, 4);
      ctx.fill();
      ctx.font = golfFont(4.4, 900);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFD21F';
      ctx.fillText('Swipe across to swing', 50, yy - 2.4);
      ctx.font = golfFont(2.9, 800);
      ctx.fillStyle = '#fff';
      ctx.fillText('when the ball reaches the plate', 50, yy + 2.6);
      ctx.globalAlpha = Math.min(1, tt * 4) * (1 - Math.max(0, tt - 0.8) * 5);
      ctx.strokeStyle = '#FFD21F';
      ctx.lineWidth = 1.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(24, yy + 6.6);
      ctx.lineTo(ax, yy + 6.6);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ax - 2, yy + 5);
      ctx.lineTo(ax + 0.4, yy + 6.6);
      ctx.lineTo(ax - 2, yy + 8.2);
      ctx.stroke();
      ctx.restore();
    }
    if (state.n === 3 && pitch && !pitch.swung && !state.hit && (pitch.wu > 0 || pitch.t < pitch.dur * 0.6)) {
      const yy = height * 0.945;
      ctx.save();
      ctx.fillStyle = 'rgba(12,22,48,.78)';
      ctx.beginPath();
      ctx.roundRect(6, yy - 7.5, 88, 15, 4);
      ctx.fill();
      ctx.font = golfFont(3.6, 900);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFD21F';
      ctx.fillText('Aim for the 2X sign', 50, yy - 2.6);
      ctx.font = golfFont(2.7, 800);
      ctx.fillStyle = '#fff';
      ctx.fillText('Swing a bit early to pull left, a bit late to go right', 50, yy + 2.6);
      ctx.restore();
    }
    if (state.hit && state.hit.kind === 'foul' && state.hit.t > 0.5)
      sportsFigures.bigText(ctx, 'FOUL BALL', 50, height * 0.3, 9, '#FFFFFF', '#9BB4D6');
  }

  derby.drawPark = function (ctx, state, t) {
    const height = state.H;
    const sk = state.shk && state.t - state.shk.t < 0.18 ? state.shk.a * (1 - (state.t - state.shk.t) / 0.18) : 0;
    if (sk) {
      ctx.save();
      ctx.translate((Math.random() - 0.5) * 2 * sk, (Math.random() - 0.5) * 2 * sk);
    }
    try {
      if (state.hit && (state.hit.kind === 'fly' || state.hit.kind === 'ground') && state.hit.t > 0.6)
        fieldCam(ctx, state, height);
      else batView(ctx, state, height);
      balls(ctx, state);
      if (state.endT != null) {
        results(ctx, state, state.H);
        return;
      }
      const F = state.fb;
      if (F && state.t - F.t < 1.1 && true) {
        const a = state.t - F.t;
        ctx.save();
        ctx.globalAlpha = Math.min(1, (1.1 - a) * 4);
        sportsFigures.bigText(
          ctx,
          F.txt,
          F.txt.length > 11 ? 50 : 66,
          (F.txt.length > 11 ? height * 0.72 : height * 0.62) - a * 4,
          F.txt.length > 8 ? 7.4 : 9,
          F.col,
          F.col === '#FFD60A' ? '#F08A12' : '#9BB4D6',
        );
        ctx.restore();
      }
    } finally {
      if (sk) ctx.restore();
    }
  };
})();
/* contact burst on the ball */
(() => {
  const derby = ARC.derby;
  if (!derby) return;

  derby.draw = function (ctx, state, t) {
    derby.drawPark(ctx, state, t);
    const F = state.cfx;
    if (!F || !F.xy || state.t - F.t > 0.24) return;
    const k = (state.t - F.t) / 0.24,
      [x, y] = F.xy,
      big = F.kind === 'hr',
      starRadius = (big ? 11 : 7) * (0.6 + k * 0.8);
    ctx.save();
    ctx.globalAlpha = 1 - k;
    ctx.translate(x, y);
    ctx.fillStyle = big ? '#FFE14A' : '#FFFFFF';
    ctx.beginPath();
    for (let j = 0; j < 18; j++) {
      const rr = j % 2 ? starRadius * 0.42 : starRadius,
        an = (j * Math.PI) / 9 + 0.2;
      ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, starRadius * 0.35, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineCap = 'round';
    ctx.lineWidth = 0.9;
    for (let j = 0; j < 10; j++) {
      const an = (j * Math.PI) / 5,
        r0 = starRadius * 1.1,
        r1 = starRadius * 1.1 + (big ? 9 : 5) * (1 - k * 0.4);
      ctx.beginPath();
      ctx.moveTo(Math.cos(an) * r0, Math.sin(an) * r0);
      ctx.lineTo(Math.cos(an) * r1, Math.sin(an) * r1);
      ctx.stroke();
    }
    if (F.q != null && F.kind !== 'foul') {
      ctx.globalAlpha = (1 - k) * 0.9;
      ctx.font = golfFont(big ? 6 : 4.5, 900);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#1E2233';
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeText('CRACK!', 0, starRadius + 6);
      ctx.fillText('CRACK!', 0, starRadius + 6);
    }
    ctx.restore();
  };
})();
