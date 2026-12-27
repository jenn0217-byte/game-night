(() => {
  const X = ARC.boxing;
  if (!X) return;
})();
/*
 * Boxing v3: a drawn cartoon opponent (people art), dizzy stars, left/right half jabs, swipe up
 * uppercut, swipe sideways to dodge with a big DODGE arrow, slow-mo counter, 3 rounds vs one
 * opponent, knockdowns with a 10 count, KO or points, one word at a time.
 */
(() => {
  const X = ARC.boxing;
  if (!X) return;
  const OPP = new Image();
  if ((window.GNART || {}).dj_m3) OPP.src = GNART.dj_m3;
  const PCx = p => {
      try {
        return wantsPink(p) ? '#FF2D87' : '#1F6BFF';
      } catch (_) {
        return '#1F6BFF';
      }
    },
    RT = 45,
    ONAME = 'Rocco';
  const OPPCH = (() => {
    try {
      return CH.npc(12, { hat: 0, gl: 0, hb: 0, fh: 0, blush: 0 });
    } catch (_) {
      return null;
    }
  })();
  X.blurb = 'Three rounds. Jab, dodge, block, knock them down.';
  try {
    G.boxing.blurb = X.blurb;
  } catch (e) {
    report(e);
  }
  X.how =
    'Tap the left half to jab with your left glove, the right half for your right. Swipe up for an uppercut, or up and to the side for a hook that curls around his guard. Hold your finger still to keep your guard up. When his glove glows, swipe the way the arrow points to dodge, then hit him while he is open. Three rounds; knock him down three times for a KO.';
  X.rules = [
    'Highest score wins. You each fight the same computer boxer for 3 rounds.',
    'Every punch that lands is 1 point, every knockdown is 50, winning the fight is 100.',
    'Tap the left or right glove to jab. Swipe up for an uppercut, sideways for a hook.',
    'Hold both to guard. Tap an arrow to dodge, then punch right away: that counter does double damage.',
    'Three knockdowns end the fight.',
  ];
  try {
  } catch (e) {
    report(e);
  }
  X.hud = S => `round ${S.rd} of 3`;
  X.init = function (S) {
    S.hp = 100;
    S.rd = 1;
    S.rt = RT;
    S.f = { hp: 140, st: 'idle', t: 2.2, side: 0, open: 0, downs: 0, blk: 0 };
    S.myDowns = 0;
    S.word = null;
    S.pause = 2;
    S.banner = 'ROUND 1';
    S.dodge = 0;
    S.dT = -9;
    S.slowT = -9;
    S.punch = null;
    S.kd = null;
  };
  const say = (S, txt, col, big) => {
    S.word = { txt, t: S.t, col: col || '#FFFFFF', big: !!big };
  };
  X.down = function (S, p) {
    S.tp = { x: p.x, y: p.y, t: S.t, mv: 0, j: 0 };
  };
  X.move = function (S, p) {
    const T = S.tp;
    if (!T) return;
    T.mv = Math.max(T.mv, Math.hypot(p.x - T.x, p.y - T.y));
    const dx = p.x - T.x,
      dy = p.y - T.y;
    if (
      !T.j &&
      S.pause <= 0 &&
      !S.kd &&
      !S.over &&
      S.t - T.t < 0.35 &&
      dy < -8 &&
      Math.abs(dx) > 6 &&
      Math.abs(dx) >= -dy * 0.5 &&
      Math.abs(dx) <= -dy * 1.6
    ) {
      T.j = 1;
      const side = dx < 0 ? 1 : -1;
      if (!(S.punch && S.t - S.punch.t < 0.24)) {
        S.punch = { side, hook: true, t: S.t };
        hit(S, false, true);
        try {
          gnFx('whoosh', { vol: 0.3 });
        } catch (e) {
          report(e);
        }
      }
    }
    if (!T.j && S.pause <= 0 && !S.kd && !S.over && S.t - T.t < 0.35) {
      if (Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        T.j = 1;
        S.dodge = dx > 0 ? 1 : -1;
        S.dT = S.t;
        try {
          gnFx('whoosh', { vol: 0.4 });
        } catch (e) {
          report(e);
        }
      } else if (dy < -9 && -dy > Math.abs(dx)) {
        T.j = 1;
        const side = T.x < 50 ? -1 : 1;
        if (!(S.punch && S.t - S.punch.t < 0.3)) {
          S.punch = { side, up: true, t: S.t };
          hit(S, true);
        }
      }
    }
  };
  X.up = function (S, p) {
    const T = S.tp;
    S.tp = null;
    S.guard = 0;
    if (!T || S.pause > 0 || S.kd || S.over) return;
    const dx = p.x - T.x,
      dy = p.y - T.y;
    if (T.j) return;
    if (S.t - T.t > 0.2 && Math.hypot(dx, dy) < 6) return;
    if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
      S.dodge = dx > 0 ? 1 : -1;
      S.dT = S.t;
      try {
        gnFx('whoosh', { vol: 0.4 });
      } catch (e) {
        report(e);
      }
      return;
    }
    const up = dy < -10,
      side = T.x < 50 ? -1 : 1;
    if (S.punch && S.t - S.punch.t < (S.punch.up ? 0.3 : S.punch.side === side ? 0.16 : 0.06)) return;
    S.punch = { side, up, t: S.t };
    hit(S, up);
  };
  function hit(S, up, hook) {
    const f = S.f;
    let dmg,
      txt,
      col = '#FFFFFF';
    if (hook && f.open <= 0) {
      dmg = f.st === 'block' ? 5 : f.st === 'wind' ? 10 : S.rnd() < 0.65 ? 8 : 1;
      txt = dmg > 1 ? 'HOOK!' : 'BLOCKED';
      if (dmg > 1) col = '#FFE9A8';
    } else if (f.open > 0) {
      dmg = up ? 24 : hook ? 18 : 13;
      txt = up ? 'UPPERCUT!' : hook ? 'HOOK!' : 'COUNTER!';
      col = '#FFD60A';
      try {
        gnImpact('heavy');
      } catch (e) {
        report(e);
      }
    } else if (f.st === 'block') {
      dmg = 1;
      txt = 'BLOCKED';
    } else if (f.st === 'wind') {
      dmg = up ? 12 : 7;
      txt = 'POW!';
    } else {
      dmg = up ? (S.rnd() < 0.5 ? 10 : 1) : S.rnd() < 0.55 ? 6 : 1;
      txt = dmg > 1 ? 'POW!' : 'BLOCKED';
    }
    f.hp -= dmg;
    S.score += dmg * 10;
    S.hitF = { t: S.t, dmg };
    if (dmg > 1) {
      S.stopT = S.t + (dmg > 10 ? 0.1 : 0.07);
      S.boom = {
        t: S.t,
        big: dmg > 10,
        x: (S.faceX || 50) + (S.punch ? S.punch.side * 4 : 0),
        y: (S.faceY || S.H * 0.3) + (up ? 6 : 0),
      };
    }
    say(S, txt, col, dmg > 10);
    try {
      gnFx(dmg > 5 ? 'thunk' : 'tok', { pitch: dmg > 10 ? 0.7 : 1.2 });
    } catch (e) {
      report(e);
    }
    if (f.hp <= 0 && !S.kd) {
      f.downs++;
      f.hp = 0;
      S.kd = { who: 'f', t: S.t };
      S.score += 300;
      say(S, 'DOWN!', '#FFD60A', true);
      try {
        gnFx('clunk');
        gnImpact('win');
      } catch (e) {
        report(e);
      }
    }
  }
  X.step = function (S, dt) {
    const f = S.f;
    if (S.over) return;
    S.guard = S.tp && !S.tp.j && S.t - S.tp.t > 0.15 && S.tp.mv < 6 && !S.kd ? 1 : 0;
    if (S.stopT && S.t < S.stopT) return;
    if (S.slowT > S.t) dt *= 0.35;
    if (S.pause > 0) {
      S.pause -= dt;
      if (S.pause <= 0) {
        S.banner = null;
        if (!S.ko) {
          say(S, 'FIGHT!', '#FFD60A', true);
          try {
            gnFx('note', { pitch: 2.2, vol: 0.6 });
            setTimeout(() => {
              try {
                gnFx('note', { pitch: 2.2, vol: 0.6 });
              } catch (e) {
                report(e);
              }
            }, 170);
          } catch (e) {
            report(e);
          }
        }
      }
      return;
    }
    if (S.kd) {
      const k = S.kd,
        n = Math.floor((S.t - k.t) / 0.55) + 1;
      k.n = Math.min(10, n);
      if (k.who === 'f') {
        if (f.downs >= 3) {
          if (S.t - k.t > 3.2) {
            S.score += 1000;
            S.banner = 'K.O.!';
            S.ko = 1;
            S.pause = 99;
            setTimeout(() => {
              S.over = true;
            }, 1800);
          }
          return;
        }
        if (k.n >= 6) {
          S.kd = null;
          f.hp = 110;
          f.st = 'idle';
          f.t = 1.4;
          f.open = 0;
          say(S, 'HE’S UP!');
        }
        return;
      } else {
        if (S.myDowns >= 3) {
          if (S.t - k.t > 3.2) {
            S.banner = 'K.O.';
            S.pause = 99;
            setTimeout(() => {
              S.over = true;
            }, 1800);
          }
          return;
        }
        if (k.n >= 5) {
          S.kd = null;
          S.hp = 60;
          f.st = 'idle';
          f.t = 1.6;
          say(S, 'YOU’RE UP!', '#7FE3FF');
        }
        return;
      }
    }
    S.rt -= dt;
    if (S.rt <= 0) {
      if (S.rd < 3) {
        S.rd++;
        S.rt = RT;
        S.banner = 'ROUND ' + S.rd;
        S.pause = 2;
        S.hp = Math.min(100, S.hp + 25);
        f.st = 'idle';
        f.t = 2;
        f.open = 0;
        try {
          gnFx('note', { pitch: 1.6 });
        } catch (e) {
          report(e);
        }
        return;
      }
      S.banner = 'TIME! ON POINTS';
      S.pause = 99;
      setTimeout(() => {
        S.over = true;
      }, 2000);
      return;
    }
    f.t -= dt;
    f.open = Math.max(0, f.open - dt);
    if (S.t - S.dT > (f.st === 'wind' ? 1.4 : 0.7)) S.dodge = 0;
    if (f.t > 0) return;
    const W = [1.15, 0.95, 0.8][S.rd - 1];
    if (f.st === 'idle' || f.st === 'block' || f.st === 'stun') {
      if (S.rnd() < 0.22 && f.st !== 'block') {
        f.st = 'block';
        f.t = 1.1;
      } else {
        f.st = 'wind';
        f.side = S.rnd() < 0.5 ? -1 : 1;
        f.t = W;
      }
    } else if (f.st === 'wind') {
      f.st = 'punch';
      f.t = 0.2;
      const need = -f.side,
        ok = S.dodge === need && S.t - S.dT < W + 0.3;
      if (ok) {
        f.open = 1.3;
        f.st = 'stun';
        f.t = 1.3;
        S.slowT = S.t + 0.55;
        say(S, 'DODGED! HIT HIM!', '#7FE3FF', true);
        try {
          gnFx('swish', { vol: 0.5 });
        } catch (e) {
          report(e);
        }
      } else if (S.guard) {
        S.hp -= 1;
        S.blkT = S.t;
        S.cheerT = 0;
        say(S, 'BLOCKED!', '#7FE3FF');
        try {
          gnFx('tok', { pitch: 0.8, vol: 0.5 });
        } catch (e) {
          report(e);
        }
      } else {
        const d = 5 + S.rd;
        S.hp -= d;
        S.hurt = S.t;
        S.cheerT = S.t;
        say(S, 'OUCH! -' + d, '#FF6B6B');
        try {
          gnFx('crunch');
          gnImpact('heavy');
        } catch (e) {
          report(e);
        }
        if (S.hp <= 0) {
          S.hp = 0;
          S.myDowns++;
          S.kd = { who: 'me', t: S.t };
          say(S, 'YOU’RE DOWN!', '#FF6B6B', true);
        }
      }
    } else if (f.st === 'punch') {
      f.st = 'idle';
      f.t = (0.8 + S.rnd() * 0.9) / (1 + (S.rd - 1) * 0.15);
    }
  };
  function star(c, x, y, r, col) {
    c.fillStyle = col;
    c.beginPath();
    for (let j = 0; j < 10; j++) {
      const rr = j % 2 ? r * 0.45 : r,
        a = -Math.PI / 2 + (j * Math.PI) / 5;
      c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath();
    c.fill();
    c.strokeStyle = '#5A3A00';
    c.lineWidth = 0.35;
    c.stroke();
  }
  function glove(c, x, y, r, col, glow, t) {
    if (glow) {
      c.fillStyle = 'rgba(255,214,10,.55)';
      c.beginPath();
      c.arc(x, y, r + 3.5 + Math.sin(t / 60) * 1.2, 0, 7);
      c.fill();
    }
    c.fillStyle = 'rgba(0,0,0,.25)';
    c.beginPath();
    c.ellipse(x + 1, y + r * 0.9, r * 0.9, r * 0.3, 0, 0, 7);
    c.fill();
    WII.ball(c, x, y, r, col);
    if (col !== '#E23B4A') {
      c.fillStyle = '#F4F4F4';
      c.beginPath();
      c.ellipse(x, y + r * 0.78, r * 0.6, r * 0.26, 0, 0, 7);
      c.fill();
    }
    c.fillStyle = 'rgba(0,0,0,.12)';
    c.beginPath();
    c.ellipse(x + r * 0.35, y + r * 0.1, r * 0.32, r * 0.55, 0, 0, 7);
    c.fill();
  }
  X.draw = function (c, S, t) {
    const H = S.H,
      f = S.f;
    WII.bg(c, H, 'bg_boxing', '#2E5BD8');
    const hitR = S.hitF && S.t - S.hitF.t < 0.18,
      shake = hitR ? (Math.random() - 0.5) * (S.hitF.dmg > 10 ? 3.5 : 1.6) : 0,
      dodx = -S.dodge * 10;
    const down = S.kd && S.kd.who === 'f',
      ko = down && f.downs >= 3,
      fx = 50 + shake + dodx + (S.kd ? 0 : Math.sin(t / 520) * 4);
    /* opponent: a real person standing inside the ring, ropes behind him */
    const feetY = H * 0.71,
      hgt = H * 0.47,
      ms0 = hgt / 312,
      headY = feetY + (112 - 308) * ms0;
    const wind = f.st === 'wind',
      punch = f.st === 'punch',
      blk = f.st === 'block',
      stun = f.open > 0;
    const handM = side =>
      down
        ? [100 + side * 62, 262]
        : punch && f.side === side
          ? [100 + side * 20, 150]
          : wind && f.side === side
            ? [100 + side * 80, 116]
            : blk
              ? [100 + side * 17, 122]
              : stun
                ? [100 + side * 50, 240]
                : [100 + side * 34, 156];
    const mood = down || stun ? 'sad' : wind ? 'angry' : S.cheerT && S.t - S.cheerT < 0.9 ? 'cheer' : null;
    if (OPPCH) {
      c.save();
      if (down) c.globalAlpha = 0.92;
      MII.draw(c, OPPCH, fx, feetY + (down ? H * 0.05 : 0), hgt, {
        view: 'front',
        mood,
        hands: [handM(-1), handM(1)],
        lean: down ? (ko ? 1.4 : 1.15) : (hitR ? -0.07 : 0) + (stun ? 0.04 : 0),
        shirt: '#E23B4A',
        pants: '#FFD21F',
        socks: '#FFFFFF',
      });
      if (!down) {
        const hx = fx,
          hy = headY + 6 * ms0,
          hr = 64 * ms0;
        c.fillStyle = '#B81D2B';
        c.beginPath();
        c.arc(hx, hy, hr * 1.2, Math.PI * 0.93, Math.PI * 2.07);
        c.arc(hx, hy + 12 * ms0, hr * 0.86, Math.PI * 2.02, Math.PI * 0.98, true);
        c.closePath();
        c.fill();
        c.strokeStyle = 'rgba(0,0,0,.25)';
        c.lineWidth = 2 * ms0;
        c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.4)';
        c.lineWidth = 5 * ms0;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(hx, hy, hr * 1.08, Math.PI * 1.25, Math.PI * 1.55);
        c.stroke();
        c.fillStyle = '#B81D2B';
        for (const sd of [-1, 1]) {
          c.beginPath();
          c.ellipse(hx + sd * hr * 0.98, hy + 14 * ms0, 13 * ms0, 26 * ms0, 0, 0, 7);
          c.fill();
        }
      }
      c.restore();
    }
    S.faceX = fx;
    S.faceY = headY;
    /* dizzy stars: when open, low or down */
    if (f.open > 0 || down || f.hp < 25) {
      for (let k = 0; k < 4; k++) {
        const a = t / 300 + (k * Math.PI) / 2;
        star(c, fx + Math.cos(a) * 14, headY - 58 * ms0 + Math.sin(a) * 3.5, 2.6, '#FFE14A');
      }
    }
    /* his gloves: red, on his own hands; the punch comes at you big */
    if (!down)
      for (const side of [-1, 1]) {
        if (punch && f.side === side) {
          glove(c, 50 + side * 10, H * 0.55, 17, '#E23B4A', false, t);
          continue;
        }
        const [mx, my] = handM(side);
        glove(
          c,
          fx + (mx - 100) * ms0,
          feetY + (my - 308) * ms0,
          (blk ? 27 : 23) * ms0,
          '#E23B4A',
          wind && f.side === side,
          t,
        );
      }
    /* impact burst where your punch lands */
    if (S.boom && S.boom.big && S.t - S.boom.t < 0.3) {
      const k = (S.t - S.boom.t) / 0.3;
      c.save();
      c.globalAlpha = 0.55 * (1 - k);
      c.strokeStyle = '#FFFFFF';
      c.lineCap = 'round';
      for (let j = 0; j < 18; j++) {
        const an = (j * Math.PI) / 9 + 0.17,
          r0 = 26 + k * 10,
          r1 = r0 + 40;
        c.lineWidth = j % 2 ? 0.8 : 1.6;
        c.beginPath();
        c.moveTo(S.boom.x + Math.cos(an) * r0, S.boom.y + Math.sin(an) * r0);
        c.lineTo(S.boom.x + Math.cos(an) * r1, S.boom.y + Math.sin(an) * r1);
        c.stroke();
      }
      c.restore();
    }
    if (S.boom && S.t - S.boom.t < 0.18) {
      const k = (S.t - S.boom.t) / 0.18,
        r = (S.boom.big ? 15 : 10) * (0.7 + k * 0.6);
      c.save();
      c.globalAlpha = 1 - k;
      c.translate(S.boom.x, S.boom.y);
      c.fillStyle = '#FFE14A';
      c.beginPath();
      for (let j = 0; j < 16; j++) {
        const rr = j % 2 ? r * 0.45 : r,
          an = (j * Math.PI) / 8;
        c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr);
      }
      c.closePath();
      c.fill();
      c.fillStyle = '#FFFFFF';
      c.beginPath();
      c.arc(0, 0, r * 0.38, 0, 7);
      c.fill();
      c.restore();
    }
    /* big DODGE arrow while he winds up */
    if (f.st === 'wind' && !S.kd) {
      const dir = -f.side,
        ax = 50 + dir * 28,
        ay = H * 0.62,
        k = 1 + Math.sin(t / 90) * 0.08;
      c.save();
      c.translate(ax, ay);
      c.scale(dir * k, k);
      c.fillStyle = '#FFD60A';
      c.strokeStyle = '#1E2233';
      c.lineWidth = 1.2;
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(-10, -4);
      c.lineTo(2, -4);
      c.lineTo(2, -9);
      c.lineTo(12, 0);
      c.lineTo(2, 9);
      c.lineTo(2, 4);
      c.lineTo(-10, 4);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
      WII.bigText(c, 'SWIPE ' + (dir > 0 ? 'RIGHT' : 'LEFT'), 50 + dir * 22, H * 0.7, 4.2, '#FFFFFF', '#1E2233');
    }
    /* my gloves: solid, my colour */
    const P = S.punch,
      pa = P ? Math.max(0, 1 - (S.t - P.t) / (P.up ? 0.32 : P.hook ? 0.26 : 0.18)) : 0,
      me_ = PCx(me),
      mdx = S.dodge * 12;
    const GL = [-1, 1].map(side => {
      let x = 50 + side * 24 + mdx,
        y = H * 0.88,
        r = 11;
      if (S.guard) {
        x = 50 + side * 9 + mdx;
        y = H * 0.66;
        r = 12.5;
      }
      if (P && P.side === side && pa > 0) {
        const e = Math.sin(pa * Math.PI);
        if (P.hook) {
          const u = 1 - pa;
          x = 50 + side * (26 - 34 * u) + mdx;
          y = H * 0.86 - H * 0.34 * e;
          r = 11 - 2.6 * e;
        } else {
          x = 50 + side * (24 - 14 * e) + mdx;
          y = H * 0.88 - (P.up ? H * 0.42 : H * 0.36) * e;
          r = 11 - 3 * e;
        }
      }
      return [x, y, r];
    });
    {
      const mh = H * 0.7,
        ms = mh / 312,
        mx = 46 + mdx * 1.1,
        my = H * 1.36,
        hit = S.hurt && S.t - S.hurt < 0.3;
      const cv = c.canvas,
        tf = c.getTransform();
      let L = window.__bxGhost;
      if (!L || L.width !== cv.width || L.height !== cv.height) {
        L = window.__bxGhost = document.createElement('canvas');
        L.width = cv.width;
        L.height = cv.height;
      }
      const lc = L.getContext('2d');
      lc.setTransform(1, 0, 0, 1, 0, 0);
      lc.clearRect(0, 0, L.width, L.height);
      lc.setTransform(tf);
      MII.draw(lc, me, mx, my, mh, {
        view: 'back',
        pants: PCx(me),
        hands: GL.map(([x, y]) => [100 + (x - mx) / ms, 308 + (y - my) / ms]),
        lean: S.dodge * 0.12 + (hit ? 0.06 : 0),
      });
      lc.setTransform(1, 0, 0, 1, 0, 0);
      lc.globalCompositeOperation = 'source-atop';
      lc.fillStyle = 'rgba(235,245,255,.45)';
      lc.fillRect(0, 0, L.width, L.height);
      lc.globalCompositeOperation = 'source-over';
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = 0.4;
      c.drawImage(L, 0, 0);
      c.restore();
    }
    GL.forEach(([x, y, r]) => glove(c, x, y, r, me_, false, t));
    if (S.hurt && S.t - S.hurt < 0.25) {
      c.fillStyle = 'rgba(255,40,40,' + 0.32 * (1 - (S.t - S.hurt) / 0.25) + ')';
      c.fillRect(0, 0, 100, H);
    }
    if (S.slowT > S.t) {
      c.fillStyle = 'rgba(120,200,255,.12)';
      c.fillRect(0, 0, 100, H);
    }
    /* bottom bar: labelled health, round + clock */
    const by = H - 13;
    c.fillStyle = 'rgba(20,30,70,.85)';
    c.fillRect(0, by, 100, 13);
    c.font = mgFont(2.6, 900);
    c.textBaseline = 'middle';
    c.fillStyle = '#fff';
    c.textAlign = 'left';
    c.fillText('You', 4, by + 4);
    c.textAlign = 'right';
    c.fillText(ONAME, 96, by + 4);
    const pie = (x, v, col) => {
      const y = by + 6.5,
        r = 4.6;
      c.fillStyle = 'rgba(0,0,0,.35)';
      c.beginPath();
      c.arc(x, y, r + 0.7, 0, 7);
      c.fill();
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x, y);
      c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, Math.min(1, v / 100)));
      c.closePath();
      c.fill();
      c.strokeStyle = '#fff';
      c.lineWidth = 0.5;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.stroke();
    };
    pie(30, S.hp, PCx(me));
    pie(70, (f.hp * 100) / 140, '#E23B4A');
    for (let i = 0; i < 3; i++) {
      c.fillStyle = i < S.rd ? '#FFD60A' : 'rgba(255,255,255,.3)';
      c.beginPath();
      c.arc(45.5 + i * 4.5, by - 1.2, 1.1, 0, 7);
      c.fill();
    }
    for (let i = 0; i < 3; i++) {
      c.fillStyle = i < f.downs ? '#FFD60A' : 'rgba(255,255,255,.25)';
      star(c, 96 - i * 4.2, by - 2.5, 1.6, i < f.downs ? '#FFD60A' : 'rgba(255,255,255,.3)');
    }
    c.save();
    c.translate(50, by + 1);
    c.fillStyle = '#22B04A';
    c.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = Math.PI / 6 + (k * Math.PI) / 3;
      c.lineTo(Math.cos(a) * 7, Math.sin(a) * 7);
    }
    c.closePath();
    c.fill();
    c.strokeStyle = '#fff';
    c.lineWidth = 0.5;
    c.stroke();
    c.font = mgFont(2.2, 900);
    c.textAlign = 'center';
    c.fillStyle = '#fff';
    c.fillText('RD ' + S.rd, 0, -2);
    c.font = mgFont(3.2, 900);
    const left = Math.max(0, Math.ceil(S.rt));
    c.fillText('0:' + String(left).padStart(2, '0'), 0, 2.2);
    c.restore();
    /* count, banner, one word at a time */
    if (S.kd && !S.ko) WII.bigText(c, String(S.kd.n || 1), 50, H * 0.42, 22, '#FFFFFF', '#9BB4D6');
    if (S.banner) WII.bigText(c, S.banner, 50, H * 0.4, S.banner.length > 8 ? 9 : 13, '#FFE14A', '#F08A12');
    const Wd = S.word;
    if (Wd && S.t - Wd.t < 0.8 && !S.banner) {
      const a = (S.t - Wd.t) / 0.8;
      c.save();
      c.globalAlpha = 1 - Math.max(0, a - 0.6) / 0.4;
      WII.bigText(
        c,
        Wd.txt,
        50,
        (S.rd === 1 && S.rt > RT - 7 ? H * 0.24 : H * 0.13) - a * 2,
        Wd.big ? 8 : 6,
        Wd.col,
        '#5A6A8A',
      );
      c.restore();
    }
    if (S.guard) {
      c.save();
      c.font = mgFont(3, 900);
      c.textAlign = 'center';
      c.lineWidth = 1;
      c.strokeStyle = '#1E2233';
      c.fillStyle = '#7FE3FF';
      c.strokeText('GUARD UP', 50, H * 0.56);
      c.fillText('GUARD UP', 50, H * 0.56);
      c.restore();
    }
    if (S.rd === 1 && S.rt > RT - 7 && !S.kd) {
      const al = Math.min(1, (S.rt - (RT - 7)) / 1);
      c.save();
      c.globalAlpha = al;
      c.fillStyle = 'rgba(16,20,48,.82)';
      c.beginPath();
      c.roundRect(14, H * 0.085, 72, 23, 4);
      c.fill();
      c.font = mgFont(3.3, 700);
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      [
        ['Tap left or right:', 'jab'],
        ['Swipe up:', 'uppercut'],
        ['Swipe up and out:', 'hook'],
        ['Hold:', 'guard'],
        ['Swipe with the arrow:', 'dodge'],
      ].forEach(([k, v], i) => {
        const y = H * 0.085 + 4.2 + i * 3.9;
        c.fillStyle = '#FFFFFF';
        c.fillText(k, 18, y);
        c.fillStyle = '#FFC1DA';
        c.fillText(v, 18 + c.measureText(k + ' ').width, y);
      });
      c.restore();
    }
  };
})();
